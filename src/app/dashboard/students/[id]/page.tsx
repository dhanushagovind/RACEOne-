'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Mail, Phone, Calendar, Ticket, GraduationCap } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { CouponCode } from '@/components/ui/CouponCode'
import { DistributeCouponModal } from '@/components/ui/DistributeCouponModal'
import { DataTable } from '@/components/ui/DataTable'
import { useToast } from '@/components/ui/Toast'
import { Student, Coupon } from '@/types'
import { formatDate, isExpired } from '@/lib/utils'
import { cn } from '@/lib/utils'

function formatFees(value: number | null | undefined) {
  const amount = typeof value === 'number' ? value : 0
  return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(amount)}`
}

export default function StudentDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { addToast } = useToast()
  const studentId = params?.id ? parseInt(params.id, 10) : NaN

  const [student, setStudent] = useState<Student | null>(null)
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [distributedCoupon, setDistributedCoupon] = useState<{ id: number; coupon_code: string } | null>(null)
  const [sendingEmail, setSendingEmail] = useState(false)

  useEffect(() => {
    if (Number.isFinite(studentId)) {
      fetchStudent()
    }
  }, [studentId])

  const fetchStudent = async () => {
    try {
      const response = await fetch(`/api/students/${studentId}`)
      const data = await response.json()

      if (data.success) {
        setStudent(data.data)
        setCoupons(data.data.coupons)
      }
    } catch (error) {
      addToast('error', 'Failed to fetch student')
    } finally {
      setIsLoading(false)
    }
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
        fetchStudent()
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
        fetchStudent()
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

  const couponColumns = [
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
      header: 'Expiry Date',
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

  if (!student) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Student not found</p>
      </div>
    )
  }

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back()
      return
    }
    router.push('/dashboard/students')
  }

  // Calculate coupon stats
  const couponStats = {
    unused: coupons.filter((c) => c.status === 'UNUSED').length,
    distributed: coupons.filter((c) => c.status === 'DISTRIBUTED').length,
    used: coupons.filter((c) => c.status === 'USED').length,
    expired: coupons.filter((c) => c.status === 'EXPIRED' || (isExpired(c.expiry_date) && c.status !== 'USED')).length,
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={handleBack}
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{student.name}</h1>
        </div>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Batch</p>
                <Link
                  href={`/dashboard/batches/${student.batch_id}`}
                  className="font-medium text-orange-600 hover:text-orange-700"
                >
                  {(student as any).batch?.name}
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Mail className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium text-gray-900">{student.email || '-'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Phone className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium text-gray-900">{student.phone || '-'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Added</p>
                <p className="font-medium text-gray-900">{formatDate(student.created_at)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Ticket className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Paid Fees</p>
                <p className="font-medium text-gray-900">{formatFees(student.paid_fees)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <Ticket className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Balance Fees</p>
                <p className="font-medium text-gray-900">{formatFees(student.balance_fees)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Coupon stats */}
      <Card>
        <CardHeader className="border-b-0 bg-white">
          <CardTitle>Coupon Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-600 font-medium">Unused</p>
              <p className="text-2xl font-bold text-blue-900 mt-1">{couponStats.unused}</p>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg">
              <p className="text-sm text-yellow-600 font-medium">Distributed</p>
              <p className="text-2xl font-bold text-yellow-900 mt-1">{couponStats.distributed}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-600 font-medium">Used</p>
              <p className="text-2xl font-bold text-green-900 mt-1">{couponStats.used}</p>
            </div>
            <div className="p-4 bg-red-50 rounded-lg">
              <p className="text-sm text-red-600 font-medium">Expired</p>
              <p className="text-2xl font-bold text-red-900 mt-1">{couponStats.expired}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Coupons table */}
      <Card>
        <CardHeader className="border-b-0 bg-white">
          <CardTitle>Coupons</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={couponColumns}
            data={coupons}
            keyExtractor={(coupon) => coupon.id}
            emptyMessage="No coupons found for this student."
          />
        </CardContent>
      </Card>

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
