export declare const swaggerSpec: {
    openapi: string;
    info: {
        title: string;
        description: string;
        version: string;
    };
    servers: {
        url: string;
        description: string;
    }[];
    components: {
        securitySchemes: {
            cookieAuth: {
                type: string;
                in: string;
                name: string;
                description: string;
            };
        };
        schemas: {
            Error: {
                type: string;
                properties: {
                    error: {
                        type: string;
                    };
                    message: {
                        type: string;
                    };
                };
            };
            User: {
                type: string;
                properties: {
                    id: {
                        type: string;
                    };
                    email: {
                        type: string;
                        format: string;
                    };
                    firstName: {
                        type: string;
                    };
                    lastName: {
                        type: string;
                    };
                    idNumber: {
                        type: string;
                        nullable: boolean;
                    };
                    phoneNumber: {
                        type: string;
                        nullable: boolean;
                    };
                    emailVerified: {
                        type: string;
                    };
                    createdAt: {
                        type: string;
                        format: string;
                    };
                    updatedAt: {
                        type: string;
                        format: string;
                    };
                };
            };
            LoanProduct: {
                type: string;
                properties: {
                    id: {
                        type: string;
                    };
                    name: {
                        type: string;
                    };
                    currency: {
                        type: string;
                        example: string;
                    };
                    minAmount: {
                        type: string;
                        description: string;
                    };
                    maxAmount: {
                        type: string;
                        description: string;
                    };
                    originationFee: {
                        type: string;
                        description: string;
                    };
                    lateFeeFixed: {
                        type: string;
                        description: string;
                    };
                    lateFeeDailyRate: {
                        type: string;
                        description: string;
                    };
                    gracePeriodDays: {
                        type: string;
                        description: string;
                    };
                    isActive: {
                        type: string;
                    };
                    createdAt: {
                        type: string;
                        format: string;
                    };
                };
            };
            LoanProductTerm: {
                type: string;
                properties: {
                    id: {
                        type: string;
                    };
                    productId: {
                        type: string;
                    };
                    termMonths: {
                        type: string;
                        description: string;
                    };
                    interestRate: {
                        type: string;
                        description: string;
                    };
                    isActive: {
                        type: string;
                    };
                    createdAt: {
                        type: string;
                        format: string;
                    };
                };
            };
            LoanApplication: {
                type: string;
                properties: {
                    id: {
                        type: string;
                    };
                    productId: {
                        type: string;
                    };
                    requestedAmount: {
                        type: string;
                    };
                    status: {
                        type: string;
                        enum: string[];
                    };
                };
            };
        };
    };
    paths: {
        '/api/auth/sign-in': {
            post: {
                tags: string[];
                summary: string;
                requestBody: {
                    required: boolean;
                    content: {
                        'application/json': {
                            schema: {
                                type: string;
                                required: string[];
                                properties: {
                                    email: {
                                        type: string;
                                        format: string;
                                    };
                                    password: {
                                        type: string;
                                        minLength: number;
                                    };
                                };
                            };
                        };
                    };
                };
                responses: {
                    '200': {
                        description: string;
                        content: {
                            'application/json': {
                                schema: {
                                    type: string;
                                    properties: {
                                        user: {
                                            $ref: string;
                                        };
                                        session: {
                                            type: string;
                                            properties: {
                                                token: {
                                                    type: string;
                                                };
                                                expiresAt: {
                                                    type: string;
                                                    format: string;
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                    '401': {
                        description: string;
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: string;
                                };
                            };
                        };
                    };
                };
            };
        };
        '/api/auth/sign-up': {
            post: {
                tags: string[];
                summary: string;
                requestBody: {
                    required: boolean;
                    content: {
                        'application/json': {
                            schema: {
                                type: string;
                                required: string[];
                                properties: {
                                    email: {
                                        type: string;
                                        format: string;
                                    };
                                    password: {
                                        type: string;
                                        minLength: number;
                                    };
                                    firstName: {
                                        type: string;
                                        minLength: number;
                                    };
                                    lastName: {
                                        type: string;
                                        minLength: number;
                                    };
                                    idNumber: {
                                        type: string;
                                        description: string;
                                    };
                                    phoneNumber: {
                                        type: string;
                                        description: string;
                                    };
                                };
                            };
                        };
                    };
                };
                responses: {
                    '201': {
                        description: string;
                        content: {
                            'application/json': {
                                schema: {
                                    type: string;
                                    properties: {
                                        user: {
                                            $ref: string;
                                        };
                                        session: {
                                            type: string;
                                            properties: {
                                                token: {
                                                    type: string;
                                                };
                                                expiresAt: {
                                                    type: string;
                                                    format: string;
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                    '400': {
                        description: string;
                    };
                };
            };
        };
        '/products': {
            get: {
                tags: string[];
                summary: string;
                security: never[];
                responses: {
                    '200': {
                        description: string;
                        content: {
                            'application/json': {
                                schema: {
                                    type: string;
                                    properties: {
                                        data: {
                                            type: string;
                                            items: {
                                                $ref: string;
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            };
        };
        '/products/{id}': {
            get: {
                tags: string[];
                summary: string;
                security: never[];
                parameters: {
                    name: string;
                    in: string;
                    required: boolean;
                    schema: {
                        type: string;
                    };
                    description: string;
                }[];
                responses: {
                    '200': {
                        description: string;
                        content: {
                            'application/json': {
                                schema: {
                                    type: string;
                                    properties: {
                                        data: {
                                            $ref: string;
                                        };
                                    };
                                };
                            };
                        };
                    };
                    '404': {
                        description: string;
                    };
                };
            };
        };
        '/products/{id}/terms': {
            get: {
                tags: string[];
                summary: string;
                description: string;
                security: never[];
                parameters: {
                    name: string;
                    in: string;
                    required: boolean;
                    schema: {
                        type: string;
                    };
                    description: string;
                }[];
                responses: {
                    '200': {
                        description: string;
                        content: {
                            'application/json': {
                                schema: {
                                    type: string;
                                    properties: {
                                        data: {
                                            type: string;
                                            items: {
                                                $ref: string;
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                    '404': {
                        description: string;
                    };
                };
            };
        };
        '/applications': {
            get: {
                tags: string[];
                summary: string;
                description: string;
                security: {
                    cookieAuth: never[];
                }[];
                responses: {
                    '200': {
                        description: string;
                        content: {
                            'application/json': {
                                schema: {
                                    type: string;
                                    properties: {
                                        data: {
                                            type: string;
                                            items: {
                                                $ref: string;
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                    '401': {
                        description: string;
                    };
                };
            };
            post: {
                tags: string[];
                summary: string;
                security: {
                    cookieAuth: never[];
                }[];
                requestBody: {
                    required: boolean;
                    content: {
                        'multipart/form-data': {
                            schema: {
                                type: string;
                                required: string[];
                                properties: {
                                    productId: {
                                        type: string;
                                    };
                                    termId: {
                                        type: string;
                                    };
                                    requestedAmount: {
                                        type: string;
                                    };
                                    declaredIncome: {
                                        type: string;
                                    };
                                    purpose: {
                                        type: string;
                                    };
                                    documents: {
                                        type: string;
                                        items: {
                                            type: string;
                                            format: string;
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
                responses: {
                    '201': {
                        description: string;
                        content: {
                            'application/json': {
                                schema: {
                                    type: string;
                                    properties: {
                                        data: {
                                            $ref: string;
                                        };
                                    };
                                };
                            };
                        };
                    };
                    '401': {
                        description: string;
                    };
                    '422': {
                        description: string;
                    };
                };
            };
        };
        '/applications/my': {
            get: {
                tags: string[];
                summary: string;
                description: string;
                security: {
                    cookieAuth: never[];
                }[];
                responses: {
                    '200': {
                        description: string;
                    };
                    '401': {
                        description: string;
                    };
                };
            };
        };
        '/applications/{id}': {
            get: {
                tags: string[];
                summary: string;
                description: string;
                security: {
                    cookieAuth: never[];
                }[];
                parameters: {
                    name: string;
                    in: string;
                    required: boolean;
                    schema: {
                        type: string;
                    };
                    description: string;
                }[];
                responses: {
                    '200': {
                        description: string;
                        content: {
                            'application/json': {
                                schema: {
                                    type: string;
                                    properties: {
                                        data: {
                                            $ref: string;
                                        };
                                    };
                                };
                            };
                        };
                    };
                    '401': {
                        description: string;
                    };
                    '404': {
                        description: string;
                    };
                };
            };
        };
        '/my-loans': {
            get: {
                tags: string[];
                summary: string;
                description: string;
                security: {
                    cookieAuth: never[];
                }[];
                responses: {
                    '200': {
                        description: string;
                        content: {
                            'application/json': {
                                schema: {
                                    type: string;
                                    properties: {
                                        data: {
                                            type: string;
                                            items: {
                                                type: string;
                                                properties: {
                                                    id: {
                                                        type: string;
                                                    };
                                                    principalAmount: {
                                                        type: string;
                                                    };
                                                    status: {
                                                        type: string;
                                                    };
                                                    startDate: {
                                                        type: string;
                                                        format: string;
                                                    };
                                                    outstandingPrincipal: {
                                                        type: string;
                                                    };
                                                    outstandingInterest: {
                                                        type: string;
                                                    };
                                                    nextDueDate: {
                                                        type: string;
                                                        format: string;
                                                    };
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                    '401': {
                        description: string;
                    };
                };
            };
        };
        '/my-loans/{id}': {
            get: {
                tags: string[];
                summary: string;
                description: string;
                security: {
                    cookieAuth: never[];
                }[];
                parameters: {
                    name: string;
                    in: string;
                    required: boolean;
                    schema: {
                        type: string;
                    };
                    description: string;
                }[];
                responses: {
                    '200': {
                        description: string;
                        content: {
                            'application/json': {
                                schema: {
                                    type: string;
                                    properties: {
                                        data: {
                                            type: string;
                                            properties: {
                                                id: {
                                                    type: string;
                                                };
                                                userId: {
                                                    type: string;
                                                };
                                                applicationId: {
                                                    type: string;
                                                };
                                                productId: {
                                                    type: string;
                                                };
                                                principalAmount: {
                                                    type: string;
                                                };
                                                termMonths: {
                                                    type: string;
                                                };
                                                interestRate: {
                                                    type: string;
                                                };
                                                status: {
                                                    type: string;
                                                };
                                                startDate: {
                                                    type: string;
                                                    format: string;
                                                };
                                                outstandingPrincipal: {
                                                    type: string;
                                                };
                                                outstandingInterest: {
                                                    type: string;
                                                };
                                                outstandingFees: {
                                                    type: string;
                                                };
                                                nextDueDate: {
                                                    type: string;
                                                    format: string;
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                    '401': {
                        description: string;
                    };
                    '404': {
                        description: string;
                    };
                };
            };
        };
        '/schedule/{loanId}': {
            get: {
                tags: string[];
                summary: string;
                security: {
                    cookieAuth: never[];
                }[];
                parameters: {
                    name: string;
                    in: string;
                    required: boolean;
                    schema: {
                        type: string;
                    };
                    description: string;
                }[];
                responses: {
                    '200': {
                        description: string;
                        content: {
                            'application/json': {
                                schema: {
                                    type: string;
                                    properties: {
                                        data: {
                                            type: string;
                                            items: {
                                                type: string;
                                                properties: {
                                                    id: {
                                                        type: string;
                                                    };
                                                    dueDate: {
                                                        type: string;
                                                        format: string;
                                                    };
                                                    principalAmount: {
                                                        type: string;
                                                    };
                                                    interestAmount: {
                                                        type: string;
                                                    };
                                                    totalAmount: {
                                                        type: string;
                                                    };
                                                    status: {
                                                        type: string;
                                                        enum: string[];
                                                    };
                                                    paidAt: {
                                                        type: string;
                                                        format: string;
                                                        nullable: boolean;
                                                    };
                                                };
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                    '401': {
                        description: string;
                    };
                    '404': {
                        description: string;
                    };
                };
            };
        };
        '/payments': {
            post: {
                tags: string[];
                summary: string;
                security: {
                    cookieAuth: never[];
                }[];
                requestBody: {
                    required: boolean;
                    content: {
                        'application/json': {
                            schema: {
                                type: string;
                                required: string[];
                                properties: {
                                    loanId: {
                                        type: string;
                                    };
                                    amount: {
                                        type: string;
                                    };
                                };
                            };
                        };
                    };
                };
                responses: {
                    '200': {
                        description: string;
                    };
                    '401': {
                        description: string;
                    };
                    '400': {
                        description: string;
                    };
                };
            };
        };
    };
    tags: {
        name: string;
        description: string;
    }[];
};
//# sourceMappingURL=swagger.d.ts.map