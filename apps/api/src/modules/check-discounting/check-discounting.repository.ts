import { eq, desc, and, sql, ilike, or } from 'drizzle-orm';
import { db } from '../../db';
import {
  checkDiscountingRequests,
  checkDiscountingLimits,
  checkDiscountingDocuments,
  checkDiscountingNotes,
  checkDiscountingAuditLogs,
  checkDiscountingNotifications,
} from '../../db/schema/check-discounting.schema';
import { user } from '../../db/schema/auth.schema';
import type {
  CreateCheckRequest,
  AddCheckNote,
  SetCheckLimit,
  AdminCheckListFilters,
} from './check-discounting.types';

export class CheckDiscountingRepository {

  // ─── Requests ───────────────────────────────────────────────────────────────

  async createRequest(userId: string, requestNumber: string, data: CreateCheckRequest & {
    status: string;
    limitAtSubmission: string;
    usedAtSubmission: string;
  }) {
    const [row] = await db
      .insert(checkDiscountingRequests)
      .values({
        userId,
        requestNumber,
        status: data.status as any,
        checkAmount:      String(data.checkAmount),
        currency:         data.currency ?? 'ILS',
        checkDate:        data.checkDate,
        checkNumber:      data.checkNumber,
        checkType:        data.checkType,
        issuerName:       data.issuerName,
        bankName:         data.bankName,
        additionalNotes:  data.additionalNotes ?? null,
        limitAtSubmission: data.limitAtSubmission,
        usedAtSubmission:  data.usedAtSubmission,
      })
      .returning();
    return row;
  }

  async findRequestById(id: string) {
    const [row] = await db
      .select({
        id:              checkDiscountingRequests.id,
        requestNumber:   checkDiscountingRequests.requestNumber,
        userId:          checkDiscountingRequests.userId,
        status:          checkDiscountingRequests.status,
        checkAmount:     checkDiscountingRequests.checkAmount,
        currency:        checkDiscountingRequests.currency,
        checkDate:       checkDiscountingRequests.checkDate,
        checkNumber:     checkDiscountingRequests.checkNumber,
        checkType:       checkDiscountingRequests.checkType,
        issuerName:      checkDiscountingRequests.issuerName,
        bankName:        checkDiscountingRequests.bankName,
        additionalNotes: checkDiscountingRequests.additionalNotes,
        limitAtSubmission: checkDiscountingRequests.limitAtSubmission,
        usedAtSubmission:  checkDiscountingRequests.usedAtSubmission,
        createdAt:       checkDiscountingRequests.createdAt,
        updatedAt:       checkDiscountingRequests.updatedAt,
        resolvedAt:      checkDiscountingRequests.resolvedAt,
        userName:        user.name,
        userEmail:       user.email,
      })
      .from(checkDiscountingRequests)
      .innerJoin(user, eq(checkDiscountingRequests.userId, user.id))
      .where(eq(checkDiscountingRequests.id, id));
    return row ?? null;
  }

  async findRequestsByUserId(userId: string) {
    return db
      .select()
      .from(checkDiscountingRequests)
      .where(eq(checkDiscountingRequests.userId, userId))
      .orderBy(desc(checkDiscountingRequests.createdAt));
  }

  async findAllRequests(filters: AdminCheckListFilters) {
    const { search, status, limitExceeded, userId, page = 1, pageSize = 20 } = filters;
    const offset = (page - 1) * pageSize;

    const conditions = [];
    if (status) {
      conditions.push(eq(checkDiscountingRequests.status, status as any));
    }
    if (limitExceeded) {
      conditions.push(eq(checkDiscountingRequests.status, 'LIMIT_EXCEEDED'));
    }
    if (userId) {
      conditions.push(eq(checkDiscountingRequests.userId, userId));
    }
    if (search) {
      conditions.push(
        or(
          ilike(user.name, `%${search}%`),
          ilike(user.email, `%${search}%`),
          ilike(checkDiscountingRequests.checkNumber, `%${search}%`),
          ilike(checkDiscountingRequests.requestNumber, `%${search}%`),
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    return db
      .select({
        id:            checkDiscountingRequests.id,
        requestNumber: checkDiscountingRequests.requestNumber,
        userId:        checkDiscountingRequests.userId,
        status:        checkDiscountingRequests.status,
        checkAmount:   checkDiscountingRequests.checkAmount,
        currency:      checkDiscountingRequests.currency,
        checkDate:     checkDiscountingRequests.checkDate,
        checkNumber:   checkDiscountingRequests.checkNumber,
        checkType:     checkDiscountingRequests.checkType,
        issuerName:    checkDiscountingRequests.issuerName,
        bankName:      checkDiscountingRequests.bankName,
        createdAt:     checkDiscountingRequests.createdAt,
        updatedAt:     checkDiscountingRequests.updatedAt,
        userName:      user.name,
        userEmail:     user.email,
      })
      .from(checkDiscountingRequests)
      .innerJoin(user, eq(checkDiscountingRequests.userId, user.id))
      .where(whereClause)
      .orderBy(desc(checkDiscountingRequests.createdAt))
      .limit(pageSize)
      .offset(offset);
  }

  async updateRequestStatus(id: string, status: string, resolvedAt?: Date) {
    const [row] = await db
      .update(checkDiscountingRequests)
      .set({
        status: status as any,
        updatedAt: new Date(),
        ...(resolvedAt ? { resolvedAt } : {}),
      })
      .where(eq(checkDiscountingRequests.id, id))
      .returning();
    return row;
  }

  async cancelRequest(id: string) {
    return this.updateRequestStatus(id, 'CANCELLED', new Date());
  }

  // ─── Limit ──────────────────────────────────────────────────────────────────

  async getLimitByUserId(userId: string) {
    const [row] = await db
      .select()
      .from(checkDiscountingLimits)
      .where(eq(checkDiscountingLimits.userId, userId));
    return row ?? null;
  }

  async upsertLimit(userId: string, adminId: string, data: SetCheckLimit) {
    const existing = await this.getLimitByUserId(userId);
    if (existing) {
      const [row] = await db
        .update(checkDiscountingLimits)
        .set({
          maxLimit:      String(data.maxLimit),
          currency:      data.currency ?? 'ILS',
          isBlocked:     data.isBlocked ?? existing.isBlocked,
          blockedReason: data.blockedReason ?? existing.blockedReason,
          updatedBy:     adminId,
          updatedAt:     new Date(),
        })
        .where(eq(checkDiscountingLimits.userId, userId))
        .returning();
      return row;
    }
    const [row] = await db
      .insert(checkDiscountingLimits)
      .values({
        userId,
        maxLimit:      String(data.maxLimit),
        currency:      data.currency ?? 'ILS',
        isBlocked:     data.isBlocked ?? false,
        blockedReason: data.blockedReason,
        updatedBy:     adminId,
      })
      .returning();
    return row;
  }

  /** Sum of checkAmount for all active (non-terminal, non-exceeded) requests for a user.
   *  LIMIT_EXCEEDED requests are excluded so they don't compound the used amount. */
  async computeUsedAmount(userId: string): Promise<number> {
    const [row] = await db
      .select({ total: sql<string>`COALESCE(SUM(check_amount::numeric), 0)` })
      .from(checkDiscountingRequests)
      .where(
        and(
          eq(checkDiscountingRequests.userId, userId),
          sql`status IN ('PENDING', 'IN_PROCESS', 'WAITING_FOR_DOCUMENTS', 'FOLLOW_UP_LATER', 'APPROVED')`,
        )
      );
    return parseFloat(row?.total ?? '0');
  }

  /** Sum of checkAmount for all COMPLETED requests for a user — lifetime utilization. */
  async computeTotalDiscounted(userId: string): Promise<number> {
    const [row] = await db
      .select({ total: sql<string>`COALESCE(SUM(check_amount::numeric), 0)` })
      .from(checkDiscountingRequests)
      .where(
        and(
          eq(checkDiscountingRequests.userId, userId),
          sql`status = 'COMPLETED'`,
        )
      );
    return parseFloat(row?.total ?? '0');
  }

  async getAllLimits() {
    return db
      .select({
        id:           checkDiscountingLimits.id,
        userId:       checkDiscountingLimits.userId,
        maxLimit:     checkDiscountingLimits.maxLimit,
        currency:     checkDiscountingLimits.currency,
        isBlocked:    checkDiscountingLimits.isBlocked,
        blockedReason: checkDiscountingLimits.blockedReason,
        updatedAt:    checkDiscountingLimits.updatedAt,
        userName:     user.name,
        userEmail:    user.email,
      })
      .from(checkDiscountingLimits)
      .innerJoin(user, eq(checkDiscountingLimits.userId, user.id))
      .orderBy(user.name);
  }

  // ─── Documents ──────────────────────────────────────────────────────────────

  async addDocument(data: {
    requestId: string;
    userId: string;
    documentType: string;
    storageKey: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
  }) {
    const [row] = await db
      .insert(checkDiscountingDocuments)
      .values({
        ...data,
        documentType: data.documentType as any,
      })
      .returning();
    return row;
  }

  async getDocumentsByRequestId(requestId: string) {
    return db
      .select()
      .from(checkDiscountingDocuments)
      .where(eq(checkDiscountingDocuments.requestId, requestId))
      .orderBy(desc(checkDiscountingDocuments.uploadedAt));
  }

  async updateDocumentStatus(docId: string, adminId: string, status: string, rejectionReason?: string) {
    const [row] = await db
      .update(checkDiscountingDocuments)
      .set({
        status: status as any,
        verifiedBy:      adminId,
        verifiedAt:      new Date(),
        rejectionReason: rejectionReason ?? null,
      })
      .where(eq(checkDiscountingDocuments.id, docId))
      .returning();
    return row;
  }

  // ─── Notes ──────────────────────────────────────────────────────────────────

  async addNote(requestId: string, authorId: string, data: AddCheckNote) {
    const [row] = await db
      .insert(checkDiscountingNotes)
      .values({
        requestId,
        authorId,
        content:     data.content,
        visibility:  data.visibility as any,
        isTask:      data.isTask ?? false,
        taskDueDate: data.taskDueDate,
      })
      .returning();
    return row;
  }

  async getNotesByRequestId(requestId: string, visibilityFilter?: 'CUSTOMER' | 'INTERNAL') {
    const conditions: any[] = [eq(checkDiscountingNotes.requestId, requestId)];
    if (visibilityFilter) {
      conditions.push(eq(checkDiscountingNotes.visibility, visibilityFilter));
    }
    return db
      .select({
        id:          checkDiscountingNotes.id,
        requestId:   checkDiscountingNotes.requestId,
        content:     checkDiscountingNotes.content,
        visibility:  checkDiscountingNotes.visibility,
        isTask:      checkDiscountingNotes.isTask,
        taskDueDate: checkDiscountingNotes.taskDueDate,
        taskDone:    checkDiscountingNotes.taskDone,
        taskDoneAt:  checkDiscountingNotes.taskDoneAt,
        createdAt:   checkDiscountingNotes.createdAt,
        authorName:  user.name,
        authorId:    checkDiscountingNotes.authorId,
      })
      .from(checkDiscountingNotes)
      .innerJoin(user, eq(checkDiscountingNotes.authorId, user.id))
      .where(and(...conditions))
      .orderBy(desc(checkDiscountingNotes.createdAt));
  }

  async markTaskDone(noteId: string, adminId: string) {
    await db
      .update(checkDiscountingNotes)
      .set({ taskDone: true, taskDoneAt: new Date(), taskDoneBy: adminId })
      .where(eq(checkDiscountingNotes.id, noteId));
  }

  // ─── Audit ──────────────────────────────────────────────────────────────────

  async addAuditLog(data: {
    requestId?: string;
    actorId?: string;
    event: string;
    metadata?: Record<string, unknown>;
  }) {
    await db
      .insert(checkDiscountingAuditLogs)
      .values({ ...data, event: data.event as any });
  }

  async getAuditLogsByRequestId(requestId: string) {
    return db
      .select({
        id:        checkDiscountingAuditLogs.id,
        event:     checkDiscountingAuditLogs.event,
        metadata:  checkDiscountingAuditLogs.metadata,
        createdAt: checkDiscountingAuditLogs.createdAt,
        actorName: user.name,
      })
      .from(checkDiscountingAuditLogs)
      .leftJoin(user, eq(checkDiscountingAuditLogs.actorId, user.id))
      .where(eq(checkDiscountingAuditLogs.requestId, requestId))
      .orderBy(desc(checkDiscountingAuditLogs.createdAt));
  }

  async getAuditLogsByTargetUser(userId: string) {
    return db
      .select({
        id:        checkDiscountingAuditLogs.id,
        event:     checkDiscountingAuditLogs.event,
        metadata:  checkDiscountingAuditLogs.metadata,
        createdAt: checkDiscountingAuditLogs.createdAt,
        actorName: user.name,
      })
      .from(checkDiscountingAuditLogs)
      .leftJoin(user, eq(checkDiscountingAuditLogs.actorId, user.id))
      .where(
        and(
          eq(checkDiscountingAuditLogs.event, 'LIMIT_UPDATED'),
          sql`${checkDiscountingAuditLogs.metadata}->>'userId' = ${userId}`,
        ),
      )
      .orderBy(desc(checkDiscountingAuditLogs.createdAt));
  }

  // ─── Notifications ──────────────────────────────────────────────────────────

  async addNotification(data: {
    requestId?: string;
    userId: string;
    subject: string;
    body: string;
    channel?: string;
  }) {
    await db
      .insert(checkDiscountingNotifications)
      .values({ ...data, channel: (data.channel ?? 'IN_APP') as any });
  }

  async getUnreadNotifications(userId: string) {
    return db
      .select()
      .from(checkDiscountingNotifications)
      .where(
        and(
          eq(checkDiscountingNotifications.userId, userId),
          eq(checkDiscountingNotifications.isRead, false),
        )
      )
      .orderBy(desc(checkDiscountingNotifications.sentAt));
  }

  async getAllNotifications(userId: string) {
    return db
      .select()
      .from(checkDiscountingNotifications)
      .where(eq(checkDiscountingNotifications.userId, userId))
      .orderBy(desc(checkDiscountingNotifications.sentAt))
      .limit(50);
  }

  async markNotificationRead(id: string) {
    await db
      .update(checkDiscountingNotifications)
      .set({ isRead: true, readAt: new Date() })
      .where(eq(checkDiscountingNotifications.id, id));
  }
}
