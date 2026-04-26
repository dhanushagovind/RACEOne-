export type UserRole = 'ADMIN' | 'STUDENT'

// User types
export interface User {
  id: number
  username: string
  role: UserRole
  name?: string | null
  email?: string | null
  phone?: string | null
  createdAt: Date
}

export interface UserSession {
  id: number
  username: string
  role: UserRole
}

// Batch types
export interface Batch {
  id: number
  name: string
  description: string | null
  createdAt: Date
  _count?: {
    users: number
  }
}

export interface BatchWithCounts extends Batch {
  usersCount: number
}



// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}



// Pagination types
export interface PaginationParams {
  page: number
  limit: number
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

// Form types
export interface LoginFormData {
  username: string
  password: string
}

export interface BatchFormData {
  name: string
  description?: string
}



// Stats types
export interface DashboardStats {
  totalBatches: number
  totalUsers: number
}
