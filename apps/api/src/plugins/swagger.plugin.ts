import fp from 'fastify-plugin';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';

export default fp(async (fastify) => {
  // ── Shared schemas ────────────────────────────────────────────────────────
  // Registered with addSchema so Fastify's serializer + @fastify/swagger both
  // resolve $ref references correctly.

  fastify.addSchema({
    $id: 'IdParam',
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'string', description: 'Resource UUID' },
    },
  });

  fastify.addSchema({
    $id: 'ErrorResponse',
    type: 'object',
    properties: {
      error: { type: 'string' },
    },
  });

  fastify.addSchema({
    $id: 'ValidationErrorResponse',
    type: 'object',
    properties: {
      error: { type: 'string', examples: ['Validation failed'] },
      issues: { type: 'object', additionalProperties: true },
    },
  });

  // ─── Loan Product Term ───────────────────────────────────────────────────
  fastify.addSchema({
    $id: 'LoanProductTerm',
    type: 'object',
    properties: {
      id: { type: 'string' },
      productId: { type: 'string' },
      termMonths: { type: 'integer' },
      interestRate: { type: 'string', examples: ['0.0250'] },
      isActive: { type: 'boolean' },
      createdAt: { type: 'string', format: 'date-time' },
    },
  });

  fastify.addSchema({
    $id: 'LoanProductTermInput',
    type: 'object',
    required: ['termMonths', 'interestRate'],
    properties: {
      termMonths: { type: 'integer', minimum: 1 },
      interestRate: { type: 'number', minimum: 0, maximum: 1, examples: [0.07] },
      isActive: { type: 'boolean', default: true },
    },
  });

  // ─── Loan Product ──────────────────────────────────────────────────────────
  fastify.addSchema({
    $id: 'LoanProduct',
    type: 'object',
    properties: {
      id: { type: 'string' },
      name: { type: 'string' },
      currency: { type: 'string', examples: ['USD'] },
      minAmount: { type: 'string' },
      maxAmount: { type: 'string' },
      originationFee: { type: 'string' },
      lateFeeFixed: { type: 'string' },
      lateFeeDailyRate: { type: 'string' },
      gracePeriodDays: { type: 'integer' },
      isActive: { type: 'boolean' },
      createdAt: { type: 'string', format: 'date-time' },
      terms: { type: 'array', items: { $ref: 'LoanProductTerm#' } },
    },
  });

  fastify.addSchema({
    $id: 'LoanProductInput',
    type: 'object',
    required: ['name', 'minAmount', 'maxAmount'],
    properties: {
      name: { type: 'string', minLength: 1 },
      currency: { type: 'string', default: 'USD' },
      minAmount: { type: 'number', exclusiveMinimum: 0 },
      maxAmount: { type: 'number', exclusiveMinimum: 0 },
      originationFee: { type: 'number', minimum: 0, maximum: 1, default: 0 },
      lateFeeFixed: { type: 'number', minimum: 0, default: 0 },
      lateFeeDailyRate: { type: 'number', minimum: 0, maximum: 1, default: 0 },
      gracePeriodDays: { type: 'integer', minimum: 0, default: 0 },
      isActive: { type: 'boolean', default: true },
    },
  });

  // ─── Loan Document ────────────────────────────────────────────────────────
  fastify.addSchema({
    $id: 'LoanDocument',
    type: 'object',
    properties: {
      id:              { type: 'string' },
      applicationId:   { type: 'string', nullable: true },
      loanId:          { type: 'string', nullable: true },
      type:            { type: 'string', enum: ['ID', 'PROOF_OF_ADDRESS', 'BANK_STATEMENT', 'CONTRACT', 'OTHER'] },
      storageProvider: { type: 'string' },
      storageKey:      { type: 'string' },
      fileName:        { type: 'string' },
      mimeType:        { type: 'string' },
      sizeBytes:       { type: 'integer' },
      checksum:        { type: 'string', nullable: true },
      status:          { type: 'string', enum: ['UPLOADED', 'VERIFIED', 'REJECTED'] },
      uploadedBy:      { type: 'string' },
      uploadedAt:      { type: 'string', format: 'date-time' },
      signedUrl:       { type: 'string', nullable: true },
    },
  });

  // ─── Loan Application ──────────────────────────────────────────────────────
  fastify.addSchema({
    $id: 'LoanApplication',
    type: 'object',
    properties: {
      id: { type: 'string' },
      userId: { type: 'string' },
      userName: { type: 'string' },
      applicationNumber: { type: 'string', nullable: true },
      userEmail: { type: 'string' },
      productId: { type: 'string' },
      termId: { type: 'string' },
      term: { type: 'string' },
      product: { type: 'string' },
      requestedAmount: { type: 'string' },
      declaredIncome: { type: 'string', nullable: true },
      declaredExpenses: { type: 'string', nullable: true },
      purpose: { type: 'string', nullable: true },
      status: {
        type: 'string',
        enum: ['DRAFT', 'SUBMITTED', 'IN_REVIEW', 'APPROVED', 'REJECTED', 'CANCELLED'],
      },
      submittedAt: { type: 'string', format: 'date-time', nullable: true },
      decidedAt: { type: 'string', format: 'date-time', nullable: true },
      createdAt: { type: 'string', format: 'date-time' },
    },
  });

  // ─── User Loan ─────────────────────────────────────────────────────────────
  fastify.addSchema({
    $id: 'UserLoan',
    type: 'object',
    properties: {
      id: { type: 'string' },
      loanNumber: { type: 'string', nullable: true },
      userId: { type: 'string' },
      userIdNumber: { type: 'string', nullable: true },
      userName: { type: 'string', nullable: true },
      userEmail: { type: 'string', nullable: true },
      userFirstName: { type: 'string', nullable: true },
      userLastName: { type: 'string', nullable: true },
      userPhone: { type: 'string', nullable: true },
      applicationId: { type: 'string' },
      fixedMonthlyPayment: { type: 'string' },
      applicationNumber: { type: 'string', nullable: true },
      productId: { type: 'string' },
      productName: { type: 'string', nullable: true },
      principalAmount: { type: 'string' },
      currency: { type: 'string' },
      termMonths: { type: 'integer' },
      interestRate: { type: 'string' },
      apr: { type: 'string', nullable: true },
      originationFee: { type: 'string' },
      status: {
        type: 'string',
        enum: ['PENDING_DISBURSE', 'DISBURSED', 'ACTIVE', 'DELINQUENT', 'CLOSED', 'DEFAULTED'],
      },
      startDate: { type: 'string', format: 'date-time', nullable: true },
      disbursedAt: { type: 'string', format: 'date-time', nullable: true },
      closedAt: { type: 'string', format: 'date-time', nullable: true },
      outstandingPrincipal: { type: 'string' },
      outstandingInterest: { type: 'string' },
      outstandingFees: { type: 'string' },
      nextDueDate: { type: 'string', format: 'date-time', nullable: true },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  });

  // ─── Application Note (comment) ───────────────────────────────────────────
  fastify.addSchema({
    $id: 'ApplicationNote',
    type: 'object',
    properties: {
      id: { type: 'string' },
      applicationId: { type: 'string' },
      authorId: { type: 'string' },
      content: { type: 'string' },
      createdAt: { type: 'string', format: 'date-time' },
      author: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
        },
      },
    },
  });

  // ─── User ──────────────────────────────────────────────────────────────────
  fastify.addSchema({
    $id: 'User',
    type: 'object',
    properties: {
      id: { type: 'string' },
      name: { type: 'string' },
      email: { type: 'string', format: 'email' },
      emailVerified: { type: 'boolean' },
      image: { type: 'string', nullable: true },
      firstName: { type: 'string' },
      lastName: { type: 'string' },
      idNumber: { type: 'string', nullable: true },
      phoneNumber: { type: 'string', nullable: true },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
      banned: { type: 'boolean' },
      banReason: { type: 'string', nullable: true },
      banExpires: { type: 'string', format: 'date-time', nullable: true },

      comments: {
        type: 'array',
        items: { $ref: 'ApplicationNote#' },
        description: 'Consolidated notes from all loan applications',
      },
    },
  });

  // ─── Dashboard ─────────────────────────────────────────────────────────────
  fastify.addSchema({
    $id: 'DashboardStats',
    type: 'object',
    properties: {
      totalUsers: { type: 'integer' },
      activeApplications: { type: 'integer' },
      pendingReview: { type: 'integer' },
      approvedThisMonth: { type: 'integer' },
      rejectedThisMonth: { type: 'integer' },
      totalLoanVolume: { type: 'number' },
      totalCheckRequests: { type: 'integer' },
    },
  });

  fastify.addSchema({
    $id: 'DashboardRecentApplication',
    type: 'object',
    properties: {
      id: { type: 'string' },
      applicationNumber: { type: 'string', nullable: true },
      userId: { type: 'string' },
      userIdNumber: { type: 'string', nullable: true },
      userName: { type: 'string' },
      userEmail: { type: 'string', format: 'email' },
      productName: { type: 'string' },
      requestedAmount: { type: 'string' },
      status: {
        type: 'string',
        enum: ['DRAFT', 'SUBMITTED', 'IN_REVIEW', 'APPROVED', 'REJECTED', 'CANCELLED'],
      },
      submittedAt: { type: 'string', format: 'date-time', nullable: true },
      createdAt: { type: 'string', format: 'date-time' },
    },
  });

  fastify.addSchema({
    $id: 'DashboardRecentUser',
    type: 'object',
    properties: {
      id: { type: 'string' },
      idNumber: { type: 'string', nullable: true },
      firstName: { type: 'string' },
      lastName: { type: 'string' },
      email: { type: 'string', format: 'email' },
      phoneNumber: { type: 'string', nullable: true },
      createdAt: { type: 'string', format: 'date-time' },
      status: { type: 'string', enum: ['verified', 'not_verified'] },
    },
  });

  // ─── Check Discounting ────────────────────────────────────────────────────
  fastify.addSchema({
    $id: 'CheckDiscountingRequest',
    type: 'object',
    properties: {
      id:                { type: 'string' },
      requestNumber:     { type: 'string' },
      userId:            { type: 'string' },
      userName:          { type: 'string', nullable: true },
      userEmail:         { type: 'string', nullable: true },
      status:            { type: 'string' },
      checkAmount:       { type: 'string' },
      currency:          { type: 'string' },
      checkDate:         { type: 'string' },
      checkNumber:       { type: 'string' },
      checkType:         { type: 'string' },
      issuerName:        { type: 'string' },
      bankName:          { type: 'string' },
      additionalNotes:   { type: 'string', nullable: true },
      limitAtSubmission: { type: 'string', nullable: true },
      usedAtSubmission:  { type: 'string', nullable: true },
      createdAt:         { type: 'string', format: 'date-time' },
      updatedAt:         { type: 'string', format: 'date-time' },
      resolvedAt:        { type: 'string', format: 'date-time', nullable: true },
    },
  });

  fastify.addSchema({
    $id: 'CheckDiscountingNote',
    type: 'object',
    properties: {
      id:          { type: 'string' },
      requestId:   { type: 'string' },
      authorId:    { type: 'string' },
      authorName:  { type: 'string', nullable: true },
      content:     { type: 'string' },
      visibility:  { type: 'string' },
      isTask:      { type: 'boolean' },
      taskDueDate: { type: 'string', nullable: true },
      taskDone:    { type: 'boolean' },
      taskDoneAt:  { type: 'string', format: 'date-time', nullable: true },
      createdAt:   { type: 'string', format: 'date-time' },
    },
  });

  fastify.addSchema({
    $id: 'CheckDiscountingDocument',
    type: 'object',
    properties: {
      id:              { type: 'string' },
      requestId:       { type: 'string' },
      userId:          { type: 'string' },
      documentType:    { type: 'string' },
      status:          { type: 'string' },
      storageKey:      { type: 'string' },
      fileName:        { type: 'string' },
      mimeType:        { type: 'string' },
      sizeBytes:       { type: 'integer' },
      rejectionReason: { type: 'string', nullable: true },
      verifiedBy:      { type: 'string', nullable: true },
      uploadedAt:      { type: 'string', format: 'date-time' },
      verifiedAt:      { type: 'string', format: 'date-time', nullable: true },
      signedUrl:       { type: 'string', nullable: true },
    },
  });

  fastify.addSchema({
    $id: 'CheckDiscountingAuditLog',
    type: 'object',
    properties: {
      id:        { type: 'string' },
      event:     { type: 'string' },
      metadata:  { type: 'object', nullable: true, additionalProperties: true },
      createdAt: { type: 'string', format: 'date-time' },
      actorName: { type: 'string', nullable: true },
    },
  });

  fastify.addSchema({
    $id: 'CheckDiscountingLimit',
    type: 'object',
    properties: {
      id:            { type: 'string' },
      userId:        { type: 'string' },
      userName:      { type: 'string', nullable: true },
      userEmail:     { type: 'string', nullable: true },
      maxLimit:      { type: 'string' },
      currency:      { type: 'string' },
      isBlocked:     { type: 'boolean' },
      blockedReason: { type: 'string', nullable: true },
      updatedAt:     { type: 'string', format: 'date-time' },
    },
  });

  fastify.addSchema({
    $id: 'CheckDiscountingLimitSnapshot',
    type: 'object',
    properties: {
      maxLimit:        { type: 'number' },
      usedAmount:      { type: 'number' },
      available:       { type: 'number' },
      totalDiscounted: { type: 'number' },
      isBlocked:       { type: 'boolean' },
      blockedReason:   { type: 'string', nullable: true },
      currency:        { type: 'string' },
    },
  });

  fastify.addSchema({
    $id: 'CheckDiscountingNotification',
    type: 'object',
    properties: {
      id:        { type: 'string' },
      requestId: { type: 'string', nullable: true },
      subject:   { type: 'string' },
      body:      { type: 'string' },
      isRead:    { type: 'boolean' },
      readAt:    { type: 'string', format: 'date-time', nullable: true },
      sentAt:    { type: 'string', format: 'date-time' },
    },
  });

  // ── Swagger / OpenAPI ─────────────────────────────────────────────────────
  await fastify.register(swagger, {
    openapi: {
      openapi: '3.0.0',
      info: {
        title: 'Loan Management API',
        description: 'REST API for the Loan Management System — loan products, applications, and user loans.',
        version: '1.0.0',
      },
      components: {
        securitySchemes: {
          cookieAuth: {
            type: 'apiKey',
            in: 'cookie',
            name: 'better-auth.session_token',
            description: 'Session cookie issued by better-auth after login.',
          },
        },
      },
      tags: [
        { name: 'Dashboard', description: 'Admin dashboard stats and recent activity' },
        { name: 'Loan Products', description: 'Manage available loan products' },
        { name: 'Loan Applications', description: 'Borrower loan applications lifecycle' },
        { name: 'User Loans', description: 'Disbursed user loans and balance management' },
        { name: 'Auth', description: 'Authentication via better-auth' },
      ],
    },
  });

  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: true,
    },
    staticCSP: true,
  });
});
