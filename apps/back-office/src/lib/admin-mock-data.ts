// Admin CRM Status Types
export type ApplicationCRMStatus =
  | "new"
  | "approved"
  | "rejected"
  | "in_process"
  | "for_further_processing"
  | "pending_documents"
  | "pending_review"

export interface AdminUser {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  idNumber: string
  address: string
  city: string
  state: string
  zipCode: string
  dateOfBirth: string
  employmentStatus: string
  annualIncome: number
  registeredDate: string
  lastLogin: string
  status: "verified" | "not_verified"
  totalLoans: number
  activeLoans: number
  totalBorrowed: number
  outstandingBalance: number
}

export interface ApplicationComment {
  id: string
  applicationId: string
  authorId: string
  authorName: string
  content: string
  createdAt: string
}

export interface AdminLoanApplication {
  id: string
  applicationNumber?: string | null
  userId: string
  userIdNumber: string | null
  userName: string
  userEmail: string
  userPhone: string
  type: string
  requestedAmount: number
  submittedDate: string
  status: ApplicationCRMStatus
  assignedTo: string | null
  lastUpdated: string
  interestRate: number | null
  documents: {
    name: string
    status: "received" | "pending" | "rejected"
    uploadedDate?: string
  }[]
  internalNotes: string
  comments: ApplicationComment[]
}

export interface CustomerNote {
  id: string
  userId: string
  authorId: string
  authorName: string
  content: string
  type: "note" | "task" | "reminder"
  isCompleted: boolean
  createdAt: string
  dueDate?: string
}

export interface AdminStats {
  totalUsers: number
  activeApplications: number
  pendingReview: number
  approvedThisMonth: number
  rejectedThisMonth: number
  totalLoanVolume: number
  totalCheckRequests: number
}
// Admin Statistics
export const adminStats: AdminStats = {
  totalUsers: 6,
  activeApplications: 5,
  pendingReview: 2,
  approvedThisMonth: 3,
  rejectedThisMonth: 1,
  totalLoanVolume: 707000,
  totalCheckRequests: 0,
}

// Helper function to get status display info
export function getApplicationStatusInfo(status: ApplicationCRMStatus) {
  const statusMap: Record<ApplicationCRMStatus, { label: string; color: string; bgColor: string }> = {
    new: { label: "New", color: "text-cyan-700", bgColor: "bg-cyan-50 border-cyan-200" },
    approved: { label: "Approved", color: "text-emerald-700", bgColor: "bg-emerald-50 border-emerald-200" },
    rejected: { label: "Rejected", color: "text-red-700", bgColor: "bg-red-50 border-red-200" },
    in_process: { label: "In Process", color: "text-blue-700", bgColor: "bg-blue-50 border-blue-200" },
    for_further_processing: { label: "Further Processing", color: "text-amber-700", bgColor: "bg-amber-50 border-amber-200" },
    pending_documents: { label: "Pending Documents", color: "text-orange-700", bgColor: "bg-orange-50 border-orange-200" },
    pending_review: { label: "Pending Review", color: "text-purple-700", bgColor: "bg-purple-50 border-purple-200" },
  }
  return statusMap[status]
}


