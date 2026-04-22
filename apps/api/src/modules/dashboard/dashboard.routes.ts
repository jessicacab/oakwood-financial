import type { FastifyInstance } from 'fastify';
import { dashboardController } from './dashboard.controller';

const TAG = ['Dashboard'];

export async function dashboardRoutes(fastify: FastifyInstance) {
  fastify.get('/', {
    schema: {
      tags: TAG,
      summary: 'Get dashboard stats and recent data',
      security: [{ cookieAuth: [] }],
      response: {
        200: {
          type: 'object',
          properties: {
            data: {
              type: 'object',
              properties: {
                stats: { $ref: 'DashboardStats#' },
                recentApplications: { type: 'array', items: { $ref: 'DashboardRecentApplication#' } },
                recentUsers: { type: 'array', items: { $ref: 'DashboardRecentUser#' } },
                recentCheckRequests: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id:            { type: 'string' },
                      requestNumber: { type: 'string' },
                      userId:        { type: 'string' },
                      userName:      { type: 'string', nullable: true },
                      userEmail:     { type: 'string', nullable: true },
                      checkAmount:   { type: 'string' },
                      currency:      { type: 'string' },
                      checkNumber:   { type: 'string' },
                      status:        { type: 'string' },
                      createdAt:     { type: 'string' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  }, dashboardController.getDashboard);
}
