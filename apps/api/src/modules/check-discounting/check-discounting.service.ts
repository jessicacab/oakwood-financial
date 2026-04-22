import { CheckDiscountingRepository } from './check-discounting.repository';
import { uploadToS3, generatePresignedUrl } from '../../lib/s3';
import { notFound, badRequest, forbidden } from '../../lib/errors';
import { generateCheckRequestNumber } from '../../lib/generate-number';
import type {
  CreateCheckRequest,
  UpdateCheckStatus,
  AddCheckNote,
  SetCheckLimit,
  AdminCheckListFilters,
} from './check-discounting.types';

export interface CheckFileUpload {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  documentType: string;
}

export class CheckDiscountingService {
  constructor(
    private readonly repo = new CheckDiscountingRepository(),
  ) {}

  // ─── Limit helpers ───────────────────────────────────────────────────────────

  async getLimitSnapshot(userId: string) {
    const limit    = await this.repo.getLimitByUserId(userId);
    const used     = await this.repo.computeUsedAmount(userId);
    const lifetime = await this.repo.computeTotalDiscounted(userId);
    return {
      maxLimit:        limit ? parseFloat(limit.maxLimit) : 0,
      usedAmount:      used,
      available:       limit ? Math.max(0, parseFloat(limit.maxLimit) - used) : 0,
      totalDiscounted: lifetime,
      isBlocked:       limit?.isBlocked ?? false,
      blockedReason:   limit?.blockedReason ?? null,
      currency:        limit?.currency ?? 'ILS',
    };
  }

  // ─── Requests (customer) ─────────────────────────────────────────────────────

  async submitRequest(
    userId: string,
    data: CreateCheckRequest,
    files: CheckFileUpload[] = [],
  ) {
    const snapshot = await this.getLimitSnapshot(userId);

    if (snapshot.isBlocked) {
      throw forbidden(snapshot.blockedReason ?? 'Your account is blocked from check discounting');
    }

    const checkAmount = Number(data.checkAmount);
    const limitExceeded = snapshot.maxLimit > 0 && (snapshot.usedAmount + checkAmount) > snapshot.maxLimit;
    const status = limitExceeded ? 'LIMIT_EXCEEDED' : 'PENDING';

    const requestNumber = await generateCheckRequestNumber();

    const request = await this.repo.createRequest(userId, requestNumber, {
      ...data,
      status,
      limitAtSubmission: String(snapshot.maxLimit),
      usedAtSubmission:  String(snapshot.usedAmount),
    });

    // Upload any attached files
    if (files.length > 0) {
      await Promise.all(
        files.map(async (f) => {
          const result = await uploadToS3({
            buffer: f.buffer,
            originalName: f.originalName,
            mimeType: f.mimeType,
            folder: `check-discounting/${request.id}`,
          });
          return this.repo.addDocument({
            requestId:    request.id,
            userId,
            documentType: f.documentType,
            storageKey:   result.storageKey,
            fileName:     result.fileName,
            mimeType:     result.mimeType,
            sizeBytes:    result.sizeBytes,
          });
        }),
      );
    }

    await this.repo.addAuditLog({
      requestId: request.id,
      actorId:   userId,
      event:     'REQUEST_CREATED',
      metadata:  { status, checkAmount, limitExceeded },
    });

    if (limitExceeded) {
      await this.repo.addNotification({
        requestId: request.id,
        userId,
        subject:   'Check Discounting Request — Limit Exceeded',
        body:      `Your request #${requestNumber} for ${data.currency ?? 'ILS'} ${checkAmount.toLocaleString()} could not be processed automatically because it exceeds your available limit. An officer will review it shortly.`,
      });
    }

    return request;
  }

  async getMyRequests(userId: string) {
    return this.repo.findRequestsByUserId(userId);
  }

  async getMyRequestById(userId: string, id: string) {
    const req = await this.repo.findRequestById(id);
    if (!req) throw notFound('Request not found');
    if (req.userId !== userId) throw forbidden();
    return req;
  }

  async cancelMyRequest(userId: string, id: string) {
    const req = await this.repo.findRequestById(id);
    if (!req) throw notFound('Request not found');
    if (req.userId !== userId) throw forbidden();

    const nonCancellable = ['APPROVED', 'COMPLETED', 'CANCELLED', 'REJECTED'];
    if (nonCancellable.includes(req.status)) {
      throw badRequest(`Cannot cancel a request with status ${req.status}`);
    }

    const updated = await this.repo.cancelRequest(id);

    await this.repo.addAuditLog({
      requestId: id,
      actorId:   userId,
      event:     'CANCELLED',
    });

    return updated;
  }

  // ─── Requests (admin) ────────────────────────────────────────────────────────

  async adminGetAll(filters: AdminCheckListFilters) {
    return this.repo.findAllRequests(filters);
  }

  async adminGetById(id: string) {
    const req = await this.repo.findRequestById(id);
    if (!req) throw notFound('Request not found');
    return req;
  }

  async adminUpdateStatus(adminId: string, id: string, data: UpdateCheckStatus) {
    const req = await this.repo.findRequestById(id);
    if (!req) throw notFound('Request not found');

    const terminal = ['COMPLETED', 'CANCELLED', 'REJECTED'];
    if (terminal.includes(req.status)) {
      throw badRequest(`Cannot change status of a ${req.status} request`);
    }

    const resolvedAt = ['APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED'].includes(data.status)
      ? new Date()
      : undefined;

    const updated = await this.repo.updateRequestStatus(id, data.status, resolvedAt);

    await this.repo.addAuditLog({
      requestId: id,
      actorId:   adminId,
      event:     'STATUS_CHANGED',
      metadata:  { from: req.status, to: data.status, reason: data.reason },
    });

    // Notify customer on key transitions
    const notifyStatuses: Record<string, string> = {
      APPROVED:               'Your check discounting request has been approved.',
      REJECTED:               `Your check discounting request has been rejected.${data.reason ? ` Reason: ${data.reason}` : ''}`,
      WAITING_FOR_DOCUMENTS:  'Additional documents are required for your check discounting request.',
      COMPLETED:              'Your check discounting request has been completed.',
    };

    const body = notifyStatuses[data.status];
    if (body) {
      await this.repo.addNotification({
        requestId: id,
        userId:    req.userId,
        subject:   `Check Request #${req.requestNumber} — ${data.status.replace(/_/g, ' ')}`,
        body,
      });
      await this.repo.addAuditLog({
        requestId: id,
        actorId:   adminId,
        event:     'NOTIFICATION_SENT',
        metadata:  { status: data.status },
      });
    }

    return updated;
  }

  // ─── Documents ───────────────────────────────────────────────────────────────

  async getDocuments(requestId: string) {
    const docs = await this.repo.getDocumentsByRequestId(requestId);
    const docsWithUrls = await Promise.all(
      docs.map(async (doc) => ({
        ...doc,
        signedUrl: await generatePresignedUrl(doc.storageKey),
      })),
    );
    return docsWithUrls;
  }

  async getMyDocuments(userId: string, requestId: string) {
    const req = await this.repo.findRequestById(requestId);
    if (!req) throw notFound('Request not found');
    if (req.userId !== userId) throw forbidden();
    return this.getDocuments(requestId);
  }

  async uploadDocument(
    requestId: string,
    userId: string,
    file: CheckFileUpload,
  ) {
    const req = await this.repo.findRequestById(requestId);
    if (!req) throw notFound('Request not found');

    const result = await uploadToS3({
      buffer: file.buffer,
      originalName: file.originalName,
      mimeType: file.mimeType,
      folder: `check-discounting/${requestId}`,
    });

    const doc = await this.repo.addDocument({
      requestId,
      userId,
      documentType: file.documentType,
      storageKey:   result.storageKey,
      fileName:     result.fileName,
      mimeType:     result.mimeType,
      sizeBytes:    result.sizeBytes,
    });

    await this.repo.addAuditLog({
      requestId,
      actorId: userId,
      event:   'DOCUMENT_UPLOADED',
      metadata: { documentType: file.documentType, fileName: file.originalName },
    });

    return doc;
  }

  async adminVerifyDocument(adminId: string, requestId: string, docId: string, status: string, rejectionReason?: string) {
    const req = await this.repo.findRequestById(requestId);
    if (!req) throw notFound('Request not found');

    const doc = await this.repo.updateDocumentStatus(docId, adminId, status, rejectionReason);

    await this.repo.addAuditLog({
      requestId,
      actorId:  adminId,
      event:    status === 'VERIFIED' ? 'DOCUMENT_VERIFIED' : 'DOCUMENT_REJECTED',
      metadata: { docId, rejectionReason },
    });

    return doc;
  }

  // ─── Notes ───────────────────────────────────────────────────────────────────

  async getNotes(requestId: string, visibilityFilter?: 'CUSTOMER' | 'INTERNAL') {
    return this.repo.getNotesByRequestId(requestId, visibilityFilter);
  }

  async addNote(requestId: string, authorId: string, data: AddCheckNote) {
    const req = await this.repo.findRequestById(requestId);
    if (!req) throw notFound('Request not found');

    const note = await this.repo.addNote(requestId, authorId, data);

    await this.repo.addAuditLog({
      requestId,
      actorId:  authorId,
      event:    'NOTE_ADDED',
      metadata: { visibility: data.visibility, isTask: data.isTask },
    });

    if (data.visibility === 'CUSTOMER') {
      await this.repo.addNotification({
        requestId,
        userId:  req.userId,
        subject: `New message on request #${req.requestNumber}`,
        body:    data.content,
      });
    }

    return note;
  }

  async markTaskDone(requestId: string, noteId: string, adminId: string) {
    const req = await this.repo.findRequestById(requestId);
    if (!req) throw notFound('Request not found');
    await this.repo.markTaskDone(noteId, adminId);
  }

  // ─── Audit ───────────────────────────────────────────────────────────────────

  async getAuditLogs(requestId: string) {
    const req = await this.repo.findRequestById(requestId);
    if (!req) throw notFound('Request not found');
    return this.repo.getAuditLogsByRequestId(requestId);
  }

  // ─── Limits (admin) ──────────────────────────────────────────────────────────

  async adminSetLimit(adminId: string, userId: string, data: SetCheckLimit) {
    const limit = await this.repo.upsertLimit(userId, adminId, data);

    await this.repo.addAuditLog({
      actorId:  adminId,
      event:    'LIMIT_UPDATED',
      metadata: { userId, ...data },
    });

    return limit;
  }

  async adminGetAllLimits() {
    return this.repo.getAllLimits();
  }

  async adminGetUserLimit(userId: string) {
    return this.getLimitSnapshot(userId);
  }

  async adminGetUserLimitAuditLogs(userId: string) {
    return this.repo.getAuditLogsByTargetUser(userId);
  }

  // ─── Notifications ───────────────────────────────────────────────────────────

  async getMyNotifications(userId: string) {
    return this.repo.getAllNotifications(userId);
  }

  async getMyUnreadNotifications(userId: string) {
    return this.repo.getUnreadNotifications(userId);
  }

  async markNotificationRead(userId: string, notificationId: string) {
    await this.repo.markNotificationRead(notificationId);
  }
}
