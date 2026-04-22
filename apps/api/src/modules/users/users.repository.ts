import { eq, desc } from 'drizzle-orm';
import { db } from '../../db';
import { user } from '../../db/schema/auth.schema';
import { applicationNotes, loanApplications } from '../../db/schema/loan-applications.schema';

export class UsersRepository {
  async findAll() {
    const rows = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
        image: user.image,
        firstName: user.firstName,
        lastName: user.lastName,
        idNumber: user.idNumber,
        phoneNumber: user.phoneNumber,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      })
      .from(user)
      .orderBy(desc(user.createdAt));
    return rows;
  }

  async findById(id: string) {
    const rows = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
        image: user.image,
        firstName: user.firstName,
        lastName: user.lastName,
        idNumber: user.idNumber,
        phoneNumber: user.phoneNumber,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        banned: user.banned,
        banReason: user.banReason,
        banExpires: user.banExpires,
      })
      .from(user)
      .where(eq(user.id, id))
      .limit(1);
    return rows[0] ?? null;
  }

  async findNotesByUser(userId: string) {
    return db
      .select({
        id: applicationNotes.id,
        applicationId: applicationNotes.applicationId,
        authorId: applicationNotes.authorId,
        content: applicationNotes.content,
        createdAt: applicationNotes.createdAt,
        author: { name: user.name, email: user.email },
      })
      .from(applicationNotes)
      .innerJoin(loanApplications, eq(applicationNotes.applicationId, loanApplications.id))
      .innerJoin(user, eq(applicationNotes.authorId, user.id))
      .where(eq(loanApplications.userId, userId))
      .orderBy(desc(applicationNotes.createdAt));
  }
}
