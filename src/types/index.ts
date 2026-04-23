export type UserRole = 'ADMIN' | 'STUDENT'

export type CouponStatus = 'UNUSED' | 'DISTRIBUTED' | 'USED' | 'EXPIRED'

// User types
export interface User {
  id: number
  username: string
  role: UserRole
  created_at: Date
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
  created_at: Date
  _count?: {
    students: number
    coupons: number
  }
}

export interface BatchWithCounts extends Batch {
  studentCount: number
  couponStats: {
    unused: number
    distributed: number
    used: number
    expired: number
  }
}

// Student types
export interface Student {
  id: number
  batch_id: number
  name: string
  email: string | null
  phone: string | null
  paid_fees: number
  balance_fees: number
  created_at: Date
}

export interface StudentWithCoupons extends Student {
  coupons: Coupon[]
}

// Coupon types
export interface Coupon {
  id: number
  batch_id: number
  student_id: number
  course_name: string
  coupon_code: string
  expiry_date: Date
  status: CouponStatus
  distributed_at: Date | null
  used_at: Date | null
  notes: string | null
  created_at: Date
  student?: Student
  batch?: Batch
}

// Audit log types
export interface AuditLog {
  id: number
  user_id: number | null
  action: string
  entity_type: string
  entity_id: number | null
  metadata_json: string | null
  created_at: Date
  user?: User
}

// CSV Import types
export interface CsvRow {
  name: string
  course_name: string
  coupon: string
  expiry_date: string
  paid_fees: string
  balance_fees: string
}

export interface ImportResult {
  totalRows: number
  inserted: number
  skipped: number
  invalidDates: number
  errors: ImportError[]
}

export interface ImportError {
  row: number
  data: CsvRow
  reason: string
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// Filter types
export interface CouponFilter {
  status?: CouponStatus
  courseName?: string
  search?: string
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

export interface CouponActionData {
  couponId: number
  action: 'distribute' | 'use' | 'undo'
  notes?: string
}

// Stats types
export interface DashboardStats {
  totalBatches: number
  totalStudents: number
  totalCoupons: number
  couponStats: {
    unused: number
    distributed: number
    used: number
    expired: number
  }
}
