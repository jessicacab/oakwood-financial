export declare class UsersRepository {
    findAll(): Promise<{
        id: string;
        name: string;
        email: string;
        emailVerified: boolean;
        image: string | null;
        firstName: string;
        lastName: string;
        idNumber: string | null;
        phoneNumber: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    findById(id: string): Promise<{
        id: string;
        name: string;
        email: string;
        emailVerified: boolean;
        image: string | null;
        firstName: string;
        lastName: string;
        idNumber: string | null;
        phoneNumber: string | null;
        createdAt: Date;
        updatedAt: Date;
        banned: boolean | null;
        banReason: string | null;
        banExpires: Date | null;
    }>;
    findNotesByUser(userId: string): Promise<{
        id: string;
        applicationId: string;
        authorId: string;
        content: string;
        createdAt: Date;
        author: {
            name: string;
            email: string;
        };
    }[]>;
}
//# sourceMappingURL=users.repository.d.ts.map