import type { FastifyRequest, FastifyReply } from 'fastify';
import { LoanApplicationsService, type FileUploadInput } from './loan-applications.service';
import {
  createLoanApplicationSchema,
  updateLoanApplicationSchema,
  updateLoanApplicationStatusSchema,
  loanApplicationParamsSchema,
  createNoteSchema,
} from '../../types/loan-applications.types';
import { documentTypeSchema, type DocumentType } from '../../types/loan-documents.types';
import { getSession } from '../../lib/session';

const service = new LoanApplicationsService();

export const loanApplicationsController = {
  async getAll(_req: FastifyRequest, reply: FastifyReply) {
    const data = await service.getAll();
    return reply.send({ data });
  },

  async getMine(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const data = await service.getByUser(session.user.id);
    return reply.send({ data });
  },

  async getById(req: FastifyRequest, reply: FastifyReply) {
    const { id } = loanApplicationParamsSchema.parse(req.params);
    const data = await service.getById(id);
    return reply.send({ data });
  },

  /** POST /api/loan-applications
   *
   * Accepts multipart/form-data:
   *   - Form fields: productId, requestedAmount, requestedTermMonths,
   *                  declaredIncome, declaredExpenses, purpose
   *   - File fields:  `documents` (multiple) – each file should have an
   *                  accompanying `documentType_N` field (N = 0,1,2...)
   *                  Defaults to `OTHER` if not provided.
   */
  async create(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });

    const fields: Record<string, string> = {};
    const files: FileUploadInput[] = [];
    let fileIndex = 0;

    // Iterate through multipart parts
    for await (const part of req.parts()) {
      if (part.type === 'file') {
        const buffer = await part.toBuffer();
        // Look up documentType_N field already parsed (or default to OTHER)
        const rawType = fields[`documentType_${fileIndex}`] ?? 'OTHER';
        const documentType = documentTypeSchema.catch('OTHER').parse(rawType);
        files.push({
          buffer,
          originalName: part.filename,
          mimeType: part.mimetype,
          documentType,
        });
        fileIndex++;
      } else {
        // Text field
        fields[part.fieldname] = part.value as string;
      }
    }

    const body = createLoanApplicationSchema.parse({
      productId: fields.productId,
      termId: fields.termId,
      requestedAmount: fields.requestedAmount ? Number(fields.requestedAmount) : undefined,
      requestedTermMonths: fields.requestedTermMonths ? Number(fields.requestedTermMonths) : undefined,
      declaredIncome: fields.declaredIncome ? Number(fields.declaredIncome) : undefined,
      declaredExpenses: fields.declaredExpenses ? Number(fields.declaredExpenses) : undefined,
      purpose: fields.purpose,
    });

    const data = await service.create(session.user.id, body, files);
    return reply.status(201).send({ data });
  },

  /** PATCH /api/loan-applications/:id */
  async update(req: FastifyRequest, reply: FastifyReply) {
    const { id } = loanApplicationParamsSchema.parse(req.params);
    const body = updateLoanApplicationSchema.parse(req.body);
    const data = await service.update(id, body);
    return reply.send({ data });
  },

  /** PATCH /api/loan-applications/:id/status */
  async updateStatus(req: FastifyRequest, reply: FastifyReply) {
    const { id } = loanApplicationParamsSchema.parse(req.params);
    const { status } = updateLoanApplicationStatusSchema.parse(req.body);
    const data = await service.updateStatus(id, status);
    return reply.send({ data });
  },

  /** DELETE /api/loan-applications/:id */
  async remove(req: FastifyRequest, reply: FastifyReply) {
    const { id } = loanApplicationParamsSchema.parse(req.params);
    await service.remove(id);
    return reply.status(204).send();
  },

  /** GET /api/loan-applications/:id/notes */
  /** GET /api/private/loan-applications/:id/documents — admin, no ownership check */
  async getDocuments(req: FastifyRequest, reply: FastifyReply) {
    const { id } = loanApplicationParamsSchema.parse(req.params);
    const data = await service.getDocuments(id);
    return reply.send({ data });
  },

  /** GET /api/client/loan-applications/:id/documents — borrower, ownership enforced */
  async getMyDocuments(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const { id } = loanApplicationParamsSchema.parse(req.params);
    const data = await service.getMyDocuments(id, session.user.id);
    return reply.send({ data });
  },

  /** POST /api/loan-applications/:id/documents */
  async uploadDocument(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const { id } = loanApplicationParamsSchema.parse(req.params);

    const fields: Record<string, string> = {};
    let file: FileUploadInput | null = null;

    for await (const part of req.parts()) {
      if (part.type === 'file') {
        const buffer = await part.toBuffer();
        const documentType = documentTypeSchema.catch('OTHER').parse(fields.documentType ?? 'OTHER') as DocumentType;
        file = { buffer, originalName: part.filename, mimeType: part.mimetype, documentType };
      } else {
        fields[part.fieldname] = part.value as string;
      }
    }

    if (!file) return reply.status(400).send({ error: 'No file uploaded' });
    const data = await service.uploadDocument(id, session.user.id, file);
    return reply.status(201).send({ data });
  },

  /** GET /api/private/loan-applications/:id/notes — admin, all notes */
  async getNotes(req: FastifyRequest, reply: FastifyReply) {
    const { id } = loanApplicationParamsSchema.parse(req.params);
    const data = await service.getNotes(id);
    return reply.send({ data });
  },

  /** GET /api/client/loan-applications/:id/notes — client, CUSTOMER-visible only */
  async getClientNotes(req: FastifyRequest, reply: FastifyReply) {
    const { id } = loanApplicationParamsSchema.parse(req.params);
    const data = await service.getClientNotes(id);
    return reply.send({ data });
  },

  /** POST /api/loan-applications/:id/notes */
  async addNote(req: FastifyRequest, reply: FastifyReply) {
    const session = await getSession(req);
    if (!session) return reply.status(401).send({ error: 'Unauthorized' });
    const { id } = loanApplicationParamsSchema.parse(req.params);
    const body = createNoteSchema.parse(req.body);
    const data = await service.addNote(id, session.user.id, body);
    return reply.status(201).send({ data });
  },
};
