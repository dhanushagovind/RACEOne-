'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Users,
  Ticket,
  Upload,
  Edit,
  Trash2,
  Download,
  CheckSquare,
  X,
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { Tabs } from '@/components/ui/Tabs'
import { SearchInput } from '@/components/ui/SearchInput'
import { DataTable } from '@/components/ui/DataTable'
import { Pagination } from '@/components/ui/Pagination'
import { Badge } from '@/components/ui/Badge'
import { CouponCode } from '@/components/ui/CouponCode'
import { DistributeCouponModal } from '@/components/ui/DistributeCouponModal'
import { ConfirmModal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { Batch, Student, Coupon, CouponStatus, ImportResult } from '@/types'
import { formatDate, isExpired, cn } from '@/lib/utils'

export default function BatchDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { addToast } = useToast()
  const batchIdentifier = params?.id || ''

  const [batch, setBatch] = useState<Batch | null>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [courseNames, setCourseNames] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('students')

  // Students filter
  const [studentSearch, setStudentSearch] = useState('')
  const [studentPage, setStudentPage] = useState(1)
  const [studentTotalPages, setStudentTotalPages] = useState(1)
  const [studentTotal, setStudentTotal] = useState(0)

  // Coupons filter
  const [couponSearch, setCouponSearch] = useState('')
  const [couponStatus, setCouponStatus] = useState<CouponStatus | ''>('')
  const [couponCourse, setCouponCourse] = useState('')
  const [couponPage, setCouponPage] = useState(1)
  const [couponTotalPages, setCouponTotalPages] = useState(1)
  const [couponTotal, setCouponTotal] = useState(0)
  const [selectedCoupons, setSelectedCoupons] = useState<number[]>([])
  const [distributedCoupon, setDistributedCoupon] = useState<{ id: number; coupon_code: string } | null>(null)
  const [sendingEmail, setSendingEmail] = useState(false)

  // Import
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [isImporting, setIsImporting] = useState(false)

  // Delete
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const limit = 10

  const fetchBatch = async () => {
    try {
      const response = await fetch(`/api/batches/${batchIdentifier}`)
      const data = await response.json()

      if (data.success) {
        setBatch(data.data)
      } else {
        router.push('/dashboard/batch')
      }
    } catch (error) {
      addToast('error', 'Failed to fetch batch')
    }
  }

  const fetchStudents = async () => {
    try {
      if (!batch) return
      const params = new URLSearchParams()
      params.set('batchId', String(batch.id))
      if (studentSearch) params.set('search', studentSearch)
      params.set('page', String(studentPage))
      params.set('limit', String(limit))

      const response = await fetch(`/api/students?${params}`)
      const data = await response.json()

      if (data.success) {
        setStudents(data.data)
        setStudentTotalPages(data.pagination.totalPages)
        setStudentTotal(data.pagination.total)
      }
    } catch (error) {
      addToast('error', 'Failed to fetch students')
    }
  }

  const fetchCoupons = async () => {
    try {
      if (!batch) return
      const params = new URLSearchParams()
      params.set('batchId', String(batch.id))
      if (couponSearch) params.set('search', couponSearch)
      if (couponStatus) params.set('status', couponStatus)
      if (couponCourse) params.set('courseName', couponCourse)
      params.set('page', String(couponPage))
      params.set('limit', String(limit))

      const response = await fetch(`/api/coupons?${params}`)
      const data = await response.json()

      if (data.success) {
        setCoupons(data.data)
        setCourseNames(data.courseNames)
        setCouponTotalPages(data.pagination.totalPages)
        setCouponTotal(data.pagination.total)
      }
    } catch (error) {
      addToast('error', 'Failed to fetch coupons')
    }
  }

  useEffect(() => {
    if (batchIdentifier) {
      fetchBatch()
    }
  }, [batchIdentifier])

  useEffect(() => {
    if (batch) {
      fetchStudents()
      fetchCoupons()
      setIsLoading(false)
    }
  }, [batch?.id])

  useEffect(() => {
    if (batch?.id) {
      fetchStudents()
    }
  }, [studentSearch, studentPage, batch?.id])

  useEffect(() => {
    if (batch?.id) {
      fetchCoupons()
    }
  }, [couponSearch, couponStatus, couponCourse, couponPage, batch?.id])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsImporting(true)
    const reader = new FileReader()

    reader.onload = async (event) => {
      const content = event.target?.result as string

      try {
        const response = await fetch('/api/import/csv', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            batchId: batch?.id,
            content,
          }),
        })

        const data = await response.json()

        if (data.success) {
          setImportResult(data.data)
          addToast('success', data.message)
          fetchStudents()
          fetchCoupons()
          fetchBatch()
        } else {
          setImportResult(data.data)
          addToast('error', data.error || 'Import failed')
        }
      } catch (error) {
        addToast('error', 'Failed to import CSV')
      } finally {
        setIsImporting(false)
      }
    }

    reader.readAsText(file)
    e.target.value = ''
  }

  const handleCouponAction = async (couponId: number, action: 'distribute' | 'use' | 'undo') => {
    try {
      const response = await fetch(`/api/coupons/${couponId}/actions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })

      const data = await response.json()

      if (data.success) {
        addToast('success', data.message)
        fetchCoupons()
        fetchBatch()
      } else {
        addToast('error', data.error)
      }
    } catch (error) {
      addToast('error', 'Action failed')
    }
  }

  const handleDistribute = async (coupon: Coupon) => {
    try {
      const response = await fetch(`/api/coupons/${coupon.id}/actions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'distribute' }),
      })

      const data = await response.json()

      if (data.success) {
        addToast('success', data.message)
        setDistributedCoupon({ id: coupon.id, coupon_code: coupon.coupon_code })
        fetchCoupons()
        fetchBatch()
      } else {
        addToast('error', data.error)
      }
    } catch {
      addToast('error', 'Action failed')
    }
  }

  const handleSendCouponEmail = async () => {
    if (!distributedCoupon) return

    setSendingEmail(true)
    try {
      const response = await fetch(`/api/coupons/${distributedCoupon.id}/email`, {
        method: 'POST',
      })
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to send email')
      }

      addToast('success', 'Coupon email sent successfully')
      setDistributedCoupon(null)
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to send email')
    } finally {
      setSendingEmail(false)
    }
  }

  const handleBulkAction = async (action: 'distribute' | 'use') => {
    if (selectedCoupons.length === 0) {
      addToast('warning', 'No coupons selected')
      return
    }

    try {
      const response = await fetch('/api/coupons/bulk-actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          couponIds: selectedCoupons,
          action,
        }),
      })

      const data = await response.json()

      if (data.success) {
        addToast('success', data.message)
        setSelectedCoupons([])
        fetchCoupons()
        fetchBatch()
      } else {
        addToast('error', data.error)
      }
    } catch (error) {
      addToast('error', 'Bulk action failed')
    }
  }

  const handleDelete = async () => {
    if (!batch) return
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/batches/${batch.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        addToast('success', 'Batch deleted successfully')
        router.push('/dashboard/batch')
      } else {
        const data = await response.json()
        addToast('error', data.error || 'Failed to delete batch')
      }
    } catch (error) {
      addToast('error', 'Failed to delete batch')
    } finally {
      setIsDeleting(false)
      setDeleteModalOpen(false)
    }
  }

  const handleExport = () => {
    if (!batch) return
    const params = new URLSearchParams()
    params.set('batchId', String(batch.id))
    if (couponStatus) params.set('status', couponStatus)
    if (couponCourse) params.set('courseName', couponCourse)

    window.open(`/api/export/coupons?${params}`, '_blank')
  }

  const studentColumns = [
    {
      key: 'name',
      header: 'Name',
      render: (student: Student) => (
        <Link
          href={`/dashboard/students/${student.id}`}
          className="font-medium text-orange-600 hover:text-orange-700"
        >
          {student.name}
        </Link>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (student: Student) => (
        <span className="text-gray-500">{student.email || '-'}</span>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (student: Student) => (
        <span className="text-gray-500">{student.phone || '-'}</span>
      ),
    },
    {
      key: 'coupons',
      header: 'Coupons',
      render: (student: Student) => (
        <span className="text-gray-600">{(student as any).couponCount || 0}</span>
      ),
    },
  ]

  const couponColumns = [
    ...(selectedCoupons.length > 0
      ? [
          {
            key: 'select',
            header: (
              <input
                type="checkbox"
                checked={selectedCoupons.length === coupons.length && coupons.length > 0}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedCoupons(coupons.map((c) => c.id))
                  } else {
                    setSelectedCoupons([])
                  }
                }}
                className="rounded border-gray-300 text-orange-500 focus:ring-orange-500"
              />
            ),
            width: '40px',
            render: (coupon: Coupon) => (
              <input
                type="checkbox"
                checked={selectedCoupons.includes(coupon.id)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedCoupons([...selectedCoupons, coupon.id])
                  } else {
                    setSelectedCoupons(selectedCoupons.filter((id) => id !== coupon.id))
                  }
                }}
                className="rounded border-gray-300 text-orange-500 focus:ring-orange-500"
              />
            ),
          },
        ]
      : []),
    {
      key: 'student',
      header: 'Student',
      render: (coupon: Coupon) => (
        <Link
          href={`/dashboard/students/${coupon.student_id}`}
          className="font-medium text-orange-600 hover:text-orange-700"
        >
          {coupon.student?.name}
        </Link>
      ),
    },
    {
      key: 'course_name',
      header: 'Course',
      render: (coupon: Coupon) => (
        <span className="text-gray-700">{coupon.course_name}</span>
      ),
    },
    {
      key: 'coupon_code',
      header: 'Coupon Code',
      render: (coupon: Coupon) => (
        <CouponCode code={coupon.coupon_code} />
      ),
    },
    {
      key: 'expiry_date',
      header: 'Expiry',
      render: (coupon: Coupon) => (
        <span className={cn(
          'text-sm',
          isExpired(coupon.expiry_date) && coupon.status !== 'USED' && 'text-red-600 font-medium'
        )}>
          {formatDate(coupon.expiry_date)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (coupon: Coupon) => <Badge status={coupon.status} />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right' as const,
      render: (coupon: Coupon) => (
        <div className="flex items-center justify-end gap-2">
          {coupon.status === 'UNUSED' && !isExpired(coupon.expiry_date) && (
            <button
              onClick={() => handleDistribute(coupon)}
              className="px-3 py-1 text-xs font-medium text-yellow-700 bg-yellow-100 hover:bg-yellow-200 rounded-lg transition-colors"
            >
              Distribute
            </button>
          )}
          {coupon.status === 'DISTRIBUTED' && (
            <button
              onClick={() => handleCouponAction(coupon.id, 'use')}
              className="px-3 py-1 text-xs font-medium text-green-700 bg-green-100 hover:bg-green-200 rounded-lg transition-colors"
            >
              Mark Used
            </button>
          )}
          {(coupon.status === 'DISTRIBUTED' || coupon.status === 'USED') && (
            <button
              onClick={() => handleCouponAction(coupon.id, 'undo')}
              className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Undo
            </button>
          )}
        </div>
      ),
    },
  ]

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
      </div>
    )
  }

  if (!batch) return null

  const tabs = [
    {
      id: 'students',
      label: `Students (${batch._count?.students || 0})`,
      content: (
        <div className="space-y-4">
          <SearchInput
            value={studentSearch}
            onChange={setStudentSearch}
            placeholder="Search students..."
            className="max-w-md"
          />
          <DataTable
            columns={studentColumns}
            data={students}
            keyExtractor={(s) => s.id}
            emptyMessage="No students found in this batch."
          />
          <Pagination
            currentPage={studentPage}
            totalPages={studentTotalPages}
            onPageChange={setStudentPage}
            totalItems={studentTotal}
            itemsPerPage={limit}
          />
        </div>
      ),
    },
    {
      id: 'coupons',
      label: `Coupons (${batch._count?.coupons || 0})`,
      content: (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap gap-4">
            <SearchInput
              value={couponSearch}
              onChange={setCouponSearch}
              placeholder="Search by student or coupon..."
              className="max-w-xs"
            />
            <select
              value={couponStatus}
              onChange={(e) => setCouponStatus(e.target.value as CouponStatus | '')}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">All Statuses</option>
              <option value="UNUSED">Unused</option>
              <option value="DISTRIBUTED">Distributed</option>
              <option value="USED">Used</option>
              <option value="EXPIRED">Expired</option>
            </select>
            <select
              value={couponCourse}
              onChange={(e) => setCouponCourse(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">All Courses</option>
              {courseNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            <Button variant="secondary" onClick={handleExport}>
              <Download className="w-4 h-4" />
              Export
            </Button>
          </div>

          {/* Bulk actions */}
          {selectedCoupons.length > 0 && (
            <div className="flex items-center gap-2 p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <span className="text-sm text-orange-800">
                {selectedCoupons.length} coupons selected
              </span>
              <div className="flex-1" />
              <button
                onClick={() => handleBulkAction('distribute')}
                className="px-3 py-1.5 text-sm font-medium text-yellow-700 bg-yellow-100 hover:bg-yellow-200 rounded-lg transition-colors"
              >
                Distribute
              </button>
              <button
                onClick={() => handleBulkAction('use')}
                className="px-3 py-1.5 text-sm font-medium text-green-700 bg-green-100 hover:bg-green-200 rounded-lg transition-colors"
              >
                Mark Used
              </button>
              <button
                onClick={() => setSelectedCoupons([])}
                className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <DataTable
            columns={couponColumns}
            data={coupons}
            keyExtractor={(c) => c.id}
            emptyMessage="No coupons found in this batch."
          />
          <Pagination
            currentPage={couponPage}
            totalPages={couponTotalPages}
            onPageChange={setCouponPage}
            totalItems={couponTotal}
            itemsPerPage={limit}
          />
        </div>
      ),
    },
    {
      id: 'import',
      label: 'Import CSV',
      content: (
        <div className="space-y-6">
          <div className="p-6 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50">
            <div className="text-center">
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900">Upload CSV File</h3>
              <p className="text-sm text-gray-500 mt-1 mb-4">
                Upload a CSV file with columns: name, course_name, coupon, expiry_date
              </p>
              <label className="inline-flex">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  disabled={isImporting}
                  className="hidden"
                />
                <span className={cn(
                  'px-4 py-2 bg-orange-500 text-white rounded-lg font-medium cursor-pointer transition-colors',
                  isImporting ? 'opacity-50 cursor-not-allowed' : 'hover:bg-orange-600'
                )}>
                  {isImporting ? 'Importing...' : 'Select CSV File'}
                </span>
              </label>
            </div>
          </div>

          {importResult && (
            <Card>
              <CardHeader className="border-b-0 bg-white">
                <CardTitle>Last Import Result</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="p-3 bg-gray-50 rounded-lg text-center">
                    <p className="text-2xl font-bold text-gray-900">{importResult.totalRows}</p>
                    <p className="text-sm text-gray-500">Total Rows</p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg text-center">
                    <p className="text-2xl font-bold text-green-900">{importResult.inserted}</p>
                    <p className="text-sm text-green-600">Inserted</p>
                  </div>
                  <div className="p-3 bg-yellow-50 rounded-lg text-center">
                    <p className="text-2xl font-bold text-yellow-900">{importResult.skipped}</p>
                    <p className="text-sm text-yellow-600">Skipped</p>
                  </div>
                  <div className="p-3 bg-red-50 rounded-lg text-center">
                    <p className="text-2xl font-bold text-red-900">{importResult.errors.length}</p>
                    <p className="text-sm text-red-600">Errors</p>
                  </div>
                </div>

                {importResult.errors.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Errors:</h4>
                    <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left">Row</th>
                            <th className="px-4 py-2 text-left">Data</th>
                            <th className="px-4 py-2 text-left">Reason</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {importResult.errors.map((error, index) => (
                            <tr key={index}>
                              <td className="px-4 py-2">{error.row}</td>
                              <td className="px-4 py-2 font-mono text-xs">
                                {error.data.name}, {error.data.coupon}
                              </td>
                              <td className="px-4 py-2 text-red-600">{error.reason}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/batch"
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{batch.name}</h1>
            {/* Description is hidden */}
            {/* <p className="text-gray-500 mt-1">{batch.description || 'No description'}</p> */}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/dashboard/batch/${batch.id}/edit`}>
            <Button variant="secondary">
              <Edit className="w-4 h-4" />
              Edit
            </Button>
          </Link>
          <Button
            variant="danger"
            onClick={() => setDeleteModalOpen(true)}
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-600 font-medium">Students</p>
          <p className="text-2xl font-bold text-blue-900 mt-1">
            {batch._count?.students || 0}
          </p>
        </div>
        <div className="p-4 bg-green-50 rounded-lg">
          <p className="text-sm text-green-600 font-medium">Unused</p>
          <p className="text-2xl font-bold text-green-900 mt-1">
            {(batch as any).couponStats?.unused || 0}
          </p>
        </div>
        <div className="p-4 bg-yellow-50 rounded-lg">
          <p className="text-sm text-yellow-600 font-medium">Distributed</p>
          <p className="text-2xl font-bold text-yellow-900 mt-1">
            {(batch as any).couponStats?.distributed || 0}
          </p>
        </div>
        <div className="p-4 bg-purple-50 rounded-lg">
          <p className="text-sm text-purple-600 font-medium">Used</p>
          <p className="text-2xl font-bold text-purple-900 mt-1">
            {(batch as any).couponStats?.used || 0}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <Card>
        <CardContent>
          <Tabs tabs={tabs} defaultTab="students" />
        </CardContent>
      </Card>

      {/* Delete confirmation */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Batch"
        message={`Are you sure you want to delete "${batch.name}"? This will also delete all students and coupons in this batch. This action cannot be undone.`}
        confirmText="Delete"
        isLoading={isDeleting}
        variant="danger"
      />

      <DistributeCouponModal
        isOpen={!!distributedCoupon}
        couponCode={distributedCoupon?.coupon_code || ''}
        onClose={() => setDistributedCoupon(null)}
        onSendEmail={handleSendCouponEmail}
        isSendingEmail={sendingEmail}
      />
    </div>
  )
}
