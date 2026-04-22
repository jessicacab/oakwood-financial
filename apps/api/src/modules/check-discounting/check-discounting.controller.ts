import type { FastifyRequest, FastifyReply } from 'fastify';
import { CheckDiscountingService } from './check-discounting.service';
import type { CheckFileUpload } from './check-discounting.service';
import {
  createCheckRequestSchema,
  updateCheckStatusSchema,
  addCheckNoteSchema,
  setCheckLimitSchema,
  adminCheckListFiltersSchema,
  checkRequestParamsSchema,
  checkNoteParamsSchema,
  checkDocumentParamsSchema,
  userIdParamsSchema,
  updateDocumentStatusSchema,
} from './check-discounting.types';
import { getSession } from '../../lib/session';

const service = new CheckDiscountingService();

export const checkDiscountingController = {

  // ─── Customer endpoints ────────────────────────────────────────────────────

  /** GET /api/client/check-discounting */
  async getMyRequests(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const data = await service.getMyRequests(session.user.id);
    return reply.send({ data });
  },

  /** GET /api/client/check-discounting/:id */
  async getMyRequestById(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const { id } = checkRequestParamsSchema.parse(req.params);
    const data = await service.getMyRequestById(session.user.id, id);
    return reply.send({ data });
  },

  /** POST /api/client/check-discounting  — multipart/form-data */
  async submitRequest(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });

    const fields: Record<string, string> = {};
    const files: CheckFileUpload[] = [];

    for await (const part of req.parts()) {
      if (part.type === 'file') {
        const buffer = await part.toBuffer();
        files.push({
          buffer,
          originalName: part.filename,
          mimeType: part.mimetype,
          documentType: fields.documentType ?? 'OTHER',
        });
      } else {
        fields[part.fieldname] = part.value as string;
      }
    }

    const body = createCheckRequestSchema.parse({
      checkAmount:    fields.checkAmount     ? Number(fields.checkAmount)    : undefined,
      checkDate:      fields.checkDate,
      checkNumber:    fields.checkNumber,
      checkType:      fields.checkType,
      issuerName:     fields.issuerName,
      bankName:       fields.bankName,
      currency:       fields.currency,
      additionalNotes: fields.additionalNotes,
    });

    const data = await service.submitRequest(session.user.id, body, files);
    return reply.status(201).send({ data });
  },

  /** PATCH /api/client/check-discounting/:id/cancel */
  async cancelMyRequest(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const { id } = checkRequestParamsSchema.parse(req.params);
    const data = await service.cancelMyRequest(session.user.id, id);
    return reply.send({ data });
  },

  /** GET /api/client/check-discounting/limit */
  async getMyLimit(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const data = await service.getLimitSnapshot(session.user.id);
    return reply.send({ data });
  },

  /** GET /api/client/check-discounting/:id/notes */
  async getMyNotes(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const { id } = checkRequestParamsSchema.parse(req.params);
    // Only customer-visible notes
    const data = await service.getNotes(id, 'CUSTOMER');
    return reply.send({ data });
  },

  /** GET /api/client/check-discounting/notifications */
  async getMyNotifications(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const data = await service.getMyNotifications(session.user.id);
    return reply.send({ data });
  },

  /** PATCH /api/client/check-discounting/notifications/:id/read */
  async markNotificationRead(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const { id } = checkRequestParamsSchema.parse(req.params);
    await service.markNotificationRead(session.user.id, id);
    return reply.status(204).send();
  },

  /** POST /api/client/check-discounting/:id/documents */
  async uploadDocument(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const { id } = checkRequestParamsSchema.parse(req.params);

    const fields: Record<string, string> = {};
    let file: CheckFileUpload | null = null;

    for await (const part of req.parts()) {
      if (part.type === 'file') {
        const buffer = await part.toBuffer();
        file = {
          buffer,
          originalName: part.filename,
          mimeType:     part.mimetype,
          documentType: fields.documentType ?? 'OTHER',
        };
      } else {
        fields[part.fieldname] = part.value as string;
      }
    }

    if (!file) return reply.status(400).send({ error: 'No file uploaded' });
    const data = await service.uploadDocument(id, session.user.id, file);
    return reply.status(201).send({ data });
  },

  // ─── Admin endpoints ───────────────────────────────────────────────────────

  /** GET /api/private/check-discounting */
  async adminGetAll(req: FastifyRequest, reply: FastifyReply) {
    const filters = adminCheckListFiltersSchema.parse(req.query);
    const data = await service.adminGetAll(filters);
    return reply.send({ data });
  },

  /** GET /api/private/check-discounting/:id */
  async adminGetById(req: FastifyRequest, reply: FastifyReply) {
    const { id } = checkRequestParamsSchema.parse(req.params);
    const data = await service.adminGetById(id);
    return reply.send({ data });
  },

  /** PATCH /api/private/check-discounting/:id/status */
  async adminUpdateStatus(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const { id } = checkRequestParamsSchema.parse(req.params);
    const body = updateCheckStatusSchema.parse(req.body);
    const data = await service.adminUpdateStatus(session.user.id, id, body);
    return reply.send({ data });
  },

  /** GET /api/private/check-discounting/:id/notes */
  async adminGetNotes(req: FastifyRequest, reply: FastifyReply) {
    const { id } = checkRequestParamsSchema.parse(req.params);
    const data = await service.getNotes(id);
    return reply.send({ data });
  },

  /** POST /api/private/check-discounting/:id/notes */
  async adminAddNote(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const { id } = checkRequestParamsSchema.parse(req.params);
    const body = addCheckNoteSchema.parse(req.body);
    const data = await service.addNote(id, session.user.id, body);
    return reply.status(201).send({ data });
  },

  /** PATCH /api/private/check-discounting/:id/notes/:noteId/done */
  async adminMarkTaskDone(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const { id, noteId } = checkNoteParamsSchema.parse(req.params);
    await service.markTaskDone(id, noteId, session.user.id);
    return reply.status(204).send();
  },

  /** GET /api/client/check-discounting/:id/documents */
  async getMyDocuments(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const { id } = checkRequestParamsSchema.parse(req.params);
    const data = await service.getMyDocuments(session.user.id, id);
    return reply.send({ data });
  },

  /** GET /api/private/check-discounting/:id/documents */
  async adminGetDocuments(req: FastifyRequest, reply: FastifyReply) {
    const { id } = checkRequestParamsSchema.parse(req.params);
    const data = await service.getDocuments(id);
    return reply.send({ data });
  },

  /** PATCH /api/private/check-discounting/:id/documents/:docId/status */
  async adminVerifyDocument(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const { id, docId } = checkDocumentParamsSchema.parse(req.params);
    const { status, rejectionReason } = updateDocumentStatusSchema.parse(req.body);
    const data = await service.adminVerifyDocument(session.user.id, id, docId, status, rejectionReason);
    return reply.send({ data });
  },

  /** GET /api/private/check-discounting/:id/audit */
  async adminGetAuditLogs(req: FastifyRequest, reply: FastifyReply) {
    const { id } = checkRequestParamsSchema.parse(req.params);
    const data = await service.getAuditLogs(id);
    return reply.send({ data });
  },

  /** GET /api/private/check-discounting/limits */
  async adminGetAllLimits(req: FastifyRequest, reply: FastifyReply) {
    const data = await service.adminGetAllLimits();
    return reply.send({ data });
  },

  /** GET /api/private/check-discounting/limits/:userId */
  async adminGetUserLimit(req: FastifyRequest, reply: FastifyReply) {
    const { userId } = userIdParamsSchema.parse(req.params);
    const data = await service.adminGetUserLimit(userId);
    return reply.send({ data });
  },

  /** GET /api/private/check-discounting/limits/:userId/audit */
  async adminGetUserLimitAuditLogs(req: FastifyRequest, reply: FastifyReply) {
    const { userId } = userIdParamsSchema.parse(req.params);
    const data = await service.adminGetUserLimitAuditLogs(userId);
    return reply.send({ data });
  },

  /** POST /api/private/check-discounting/limits/:userId */
  async adminSetLimit(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const { userId } = userIdParamsSchema.parse(req.params);
    const body = setCheckLimitSchema.parse(req.body);
    const data = await service.adminSetLimit(session.user.id, userId, body);
    return reply.send({ data });
  },
};
