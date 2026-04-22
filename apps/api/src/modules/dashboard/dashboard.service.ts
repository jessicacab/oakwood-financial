import { DashboardRepository } from './dashboard.repository';

export class DashboardService {
  constructor(private readonly repo = new DashboardRepository()) { }

  async getDashboardData() {
    const [stats, recentApplications, recentUsersRaw, recentCheckRequests] = await Promise.all([
      this.repo.getStats(),
      this.repo.getRecentApplications(),
      this.repo.getRecentUsers(),
      this.repo.getRecentCheckRequests(),
    ]);
    const recentUsers = recentUsersRaw.map(user => ({
      ...user,
      status: user.emailVerified ? 'verified' : 'not_verified',
    }));
    return { stats, recentApplications, recentUsers, recentCheckRequests };
  }
}
