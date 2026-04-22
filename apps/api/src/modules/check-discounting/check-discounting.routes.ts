import type { FastifyInstance } from 'fastify';
import { checkDiscountingController } from './check-discounting.controller';

const TAG_CLIENT = ['Check Discounting — Client'];
const TAG_ADMIN  = ['Check Discounting — Admin'];

const reqResponse       = { type: 'object', properties: { data: { $ref: 'CheckDiscountingRequest#' } } };
const reqListResponse   = { type: 'object', properties: { data: { type: 'array', items: { $ref: 'CheckDiscountingRequest#' } } } };
const noteListResponse  = { type: 'object', properties: { data: { type: 'array', items: { $ref: 'CheckDiscountingNote#' } } } };
const noteResponse      = { type: 'object', properties: { data: { $ref: 'CheckDiscountingNote#' } } };
const docListResponse   = { type: 'object', properties: { data: { type: 'array', items: { $ref: 'CheckDiscountingDocument#' } } } };
const docResponse       = { type: 'object', properties: { data: { $ref: 'CheckDiscountingDocument#' } } };
const auditListResponse = { type: 'object', properties: { data: { type: 'array', items: { $ref: 'CheckDiscountingAuditLog#' } } } };
const limitResponse     = { type: 'object', properties: { data: { $ref: 'CheckDiscountingLimitSnapshot#' } } };
const limitListResponse = { type: 'object', properties: { data: { type: 'array', items: { $ref: 'CheckDiscountingLimit#' } } } };
const notifListResponse = { type: 'object', properties: { data: { type: 'array', items: { $ref: 'CheckDiscountingNotification#' } } } };

const notFound     = { $ref: 'ErrorResponse#' };
const unauthorized = { $ref: 'ErrorResponse#' };

/** Routes registered under /api/client/check-discounting */
export async function checkDiscountingClientRoutes(fastify: FastifyInstance) {
  // GET  /  — list my requests
  fastify.get('/', {
    schema: {
      tags: TAG_CLIENT,
      summary: 'List my check discounting requests',
      security: [{ cookieAuth: [] }],
      response: { 200: reqListResponse, 401: unauthorized },
    },
  }, checkDiscountingController.getMyRequests);

  // GET  /limit  — my limit snapshot
  fastify.get('/limit', {
    schema: {
      tags: TAG_CLIENT,
      summary: 'Get my check discounting limit',
      security: [{ cookieAuth: [] }],
      response: { 200: limitResponse, 401: unauthorized },
    },
  }, checkDiscountingController.getMyLimit);

  // GET  /notifications
  fastify.get('/notifications', {
    schema: {
      tags: TAG_CLIENT,
      summary: 'Get my notifications',
      security: [{ cookieAuth: [] }],
      response: { 200: notifListResponse, 401: unauthorized },
    },
  }, checkDiscountingController.getMyNotifications);

  // PATCH  /notifications/:id/read
  fastify.patch('/notifications/:id/read', {
    schema: {
      tags: TAG_CLIENT,
      summary: 'Mark a notification as read',
      security: [{ cookieAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' } },
      },
      response: { 204: {}, 401: unauthorized },
    },
  }, checkDiscountingController.markNotificationRead);

  // GET  /:id  — request detail
  fastify.get('/:id', {
    schema: {
      tags: TAG_CLIENT,
      summary: 'Get my check discounting request by ID',
      security: [{ cookieAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' } },
      },
      response: { 200: reqResponse, 401: unauthorized, 404: notFound },
    },
  }, checkDiscountingController.getMyRequestById);

  // POST  /  — submit request (multipart)
  fastify.post('/', {
    schema: {
      tags: TAG_CLIENT,
      summary: 'Submit a check discounting request',
      description: 'Accepts multipart/form-data. Provide request fields as form fields. Optionally attach a check scan as a file part.',
      security: [{ cookieAuth: [] }],
      consumes: ['multipart/form-data'],
      response: { 201: reqResponse, 401: unauthorized, 422: { $ref: 'ValidationErrorResponse#' } },
    },
  }, checkDiscountingController.submitRequest);

  // PATCH /:id/cancel
  fastify.patch('/:id/cancel', {
    schema: {
      tags: TAG_CLIENT,
      summary: 'Cancel my check discounting request',
      security: [{ cookieAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' } },
      },
      response: { 200: reqResponse, 401: unauthorized, 404: notFound },
    },
  }, checkDiscountingController.cancelMyRequest);

  // GET  /:id/notes  — customer-visible notes
  fastify.get('/:id/notes', {
    schema: {
      tags: TAG_CLIENT,
      summary: 'Get customer-visible notes for a request',
      security: [{ cookieAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' } },
      },
      response: { 200: noteListResponse, 401: unauthorized },
    },
  }, checkDiscountingController.getMyNotes);

  // POST /:id/documents  — upload additional document
  fastify.post('/:id/documents', {
    schema: {
      tags: TAG_CLIENT,
      summary: 'Upload a document for a check discounting request',
      security: [{ cookieAuth: [] }],
      consumes: ['multipart/form-data'],
      params: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' } },
      },
      response: { 201: docResponse, 401: unauthorized, 404: notFound },
    },
  }, checkDiscountingController.uploadDocument);

  // GET  /:id/documents  — list documents for my request (with signed URLs)
  fastify.get('/:id/documents', {
    schema: {
      tags: TAG_CLIENT,
      summary: 'List documents for my check discounting request',
      security: [{ cookieAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' } },
      },
      response: { 200: docListResponse, 401: unauthorized, 404: notFound },
    },
  }, checkDiscountingController.getMyDocuments);
}

/** Routes registered under /api/private/check-discounting */
export async function checkDiscountingPrivateRoutes(fastify: FastifyInstance) {
  // GET  /  — list all requests with filters
  fastify.get('/', {
    schema: {
      tags: TAG_ADMIN,
      summary: 'List all check discounting requests (admin)',
      security: [{ cookieAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          search:        { type: 'string' },
          status:        { type: 'string' },
          limitExceeded: { type: 'boolean' },
          userId:        { type: 'string' },
          page:          { type: 'integer', default: 1 },
          pageSize:      { type: 'integer', default: 20 },
        },
      },
      response: { 200: reqListResponse, 401: unauthorized },
    },
  }, checkDiscountingController.adminGetAll);

  // GET  /limits  — all customer limits
  fastify.get('/limits', {
    schema: {
      tags: TAG_ADMIN,
      summary: 'List all customer check discounting limits',
      security: [{ cookieAuth: [] }],
      response: { 200: limitListResponse, 401: unauthorized },
    },
  }, checkDiscountingController.adminGetAllLimits);

  // GET  /limits/:userId
  fastify.get('/limits/:userId', {
    schema: {
      tags: TAG_ADMIN,
      summary: 'Get limit snapshot for a specific customer',
      security: [{ cookieAuth: [] }],
      params: {
        type: 'object',
        required: ['userId'],
        properties: { userId: { type: 'string' } },
      },
      response: { 200: limitResponse, 401: unauthorized },
    },
  }, checkDiscountingController.adminGetUserLimit);

  // GET  /limits/:userId/audit  — limit change history
  fastify.get('/limits/:userId/audit', {
    schema: {
      tags: TAG_ADMIN,
      summary: 'Get limit change audit log for a customer',
      security: [{ cookieAuth: [] }],
      params: {
        type: 'object',
        required: ['userId'],
        properties: { userId: { type: 'string' } },
      },
      response: { 200: auditListResponse, 401: unauthorized },
    },
  }, checkDiscountingController.adminGetUserLimitAuditLogs);

  // POST /limits/:userId  — set or update limit
  fastify.post('/limits/:userId', {
    schema: {
      tags: TAG_ADMIN,
      summary: 'Set or update check discounting limit for a customer',
      security: [{ cookieAuth: [] }],
      params: {
        type: 'object',
        required: ['userId'],
        properties: { userId: { type: 'string' } },
      },
      body: {
        type: 'object',
        required: ['maxLimit'],
        properties: {
          maxLimit:      { type: 'number', minimum: 0 },
          currency:      { type: 'string' },
          isBlocked:     { type: 'boolean' },
          blockedReason: { type: 'string' },
        },
      },
      response: { 200: limitResponse, 401: unauthorized },
    },
  }, checkDiscountingController.adminSetLimit);

  // GET  /:id
  fastify.get('/:id', {
    schema: {
      tags: TAG_ADMIN,
      summary: 'Get check discounting request detail (admin)',
      security: [{ cookieAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' } },
      },
      response: { 200: reqResponse, 401: unauthorized, 404: notFound },
    },
  }, checkDiscountingController.adminGetById);

  // PATCH /:id/status
  fastify.patch('/:id/status', {
    schema: {
      tags: TAG_ADMIN,
      summary: 'Update status of a check discounting request',
      security: [{ cookieAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' } },
      },
      body: {
        type: 'object',
        required: ['status'],
        properties: {
          status: {
            type: 'string',
            enum: ['IN_PROCESS','WAITING_FOR_DOCUMENTS','FOLLOW_UP_LATER','LIMIT_EXCEEDED','APPROVED','REJECTED','COMPLETED','CANCELLED'],
          },
          reason: { type: 'string' },
        },
      },
      response: { 200: reqResponse, 400: notFound, 401: unauthorized, 404: notFound },
    },
  }, checkDiscountingController.adminUpdateStatus);

  // GET  /:id/notes
  fastify.get('/:id/notes', {
    schema: {
      tags: TAG_ADMIN,
      summary: 'Get all notes for a request (admin)',
      security: [{ cookieAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' } },
      },
      response: { 200: noteListResponse, 401: unauthorized },
    },
  }, checkDiscountingController.adminGetNotes);

  // POST /:id/notes
  fastify.post('/:id/notes', {
    schema: {
      tags: TAG_ADMIN,
      summary: 'Add a note to a request',
      security: [{ cookieAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' } },
      },
      body: {
        type: 'object',
        required: ['content'],
        properties: {
          content:     { type: 'string', minLength: 1 },
          visibility:  { type: 'string', enum: ['INTERNAL', 'CUSTOMER'] },
          isTask:      { type: 'boolean' },
          taskDueDate: { type: 'string' },
        },
      },
      response: { 201: noteResponse, 401: unauthorized, 404: notFound },
    },
  }, checkDiscountingController.adminAddNote);

  // PATCH /:id/notes/:noteId/done
  fastify.patch('/:id/notes/:noteId/done', {
    schema: {
      tags: TAG_ADMIN,
      summary: 'Mark a task note as done',
      security: [{ cookieAuth: [] }],
      params: {
        type: 'object',
        required: ['id', 'noteId'],
        properties: {
          id:     { type: 'string' },
          noteId: { type: 'string' },
        },
      },
      response: { 204: {}, 401: unauthorized },
    },
  }, checkDiscountingController.adminMarkTaskDone);

  // GET  /:id/documents
  fastify.get('/:id/documents', {
    schema: {
      tags: TAG_ADMIN,
      summary: 'Get documents for a request',
      security: [{ cookieAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' } },
      },
      response: { 200: docListResponse, 401: unauthorized },
    },
  }, checkDiscountingController.adminGetDocuments);

  // PATCH /:id/documents/:docId/status
  fastify.patch('/:id/documents/:docId/status', {
    schema: {
      tags: TAG_ADMIN,
      summary: 'Verify or reject a document',
      security: [{ cookieAuth: [] }],
      params: {
        type: 'object',
        required: ['id', 'docId'],
        properties: {
          id:    { type: 'string' },
          docId: { type: 'string' },
        },
      },
      body: {
        type: 'object',
        required: ['status'],
        properties: {
          status:          { type: 'string', enum: ['VERIFIED', 'REJECTED'] },
          rejectionReason: { type: 'string' },
        },
      },
      response: { 200: docResponse, 401: unauthorized, 404: notFound },
    },
  }, checkDiscountingController.adminVerifyDocument);

  // GET  /:id/audit
  fastify.get('/:id/audit', {
    schema: {
      tags: TAG_ADMIN,
      summary: 'Get audit log for a request',
      security: [{ cookieAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' } },
      },
      response: { 200: auditListResponse, 401: unauthorized },
    },
  }, checkDiscountingController.adminGetAuditLogs);
}
