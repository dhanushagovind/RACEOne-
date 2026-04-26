'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Edit, Trash2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { SearchInput } from '@/components/ui/SearchInput'
import { DataTable } from '@/components/ui/DataTable'
import { Pagination } from '@/components/ui/Pagination'
import { ConfirmModal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { Batch, User } from '@/types'

export default function BatchDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { addToast } = useToast()
  const batchIdentifier = params?.id || ''

  const [batch, setBatch] = useState<Batch | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Users filter
  const [userSearch, setUserSearch] = useState('')
  const [userPage, setUserPage] = useState(1)
  const [userTotalPages, setUserTotalPages] = useState(1)
  const [userTotal, setUserTotal] = useState(0)

  // Delete
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const limit = 10

  const fetchBatch = async () => {
    try {
      const response = await fetch(`/api/v1/admin/batches/${batchIdentifier}`)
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

  const fetchUsers = async () => {
    try {
      if (!batch) return
      const params = new URLSearchParams()
      params.set('batchId', String(batch.id))
      if (userSearch) params.set('search', userSearch)
      params.set('page', String(userPage))
      params.set('limit', String(limit))

      const response = await fetch(`/api/v1/admin/students?${params}`)
      const data = await response.json()

      if (data.success) {
        setUsers(data.data)
        setUserTotalPages(data.pagination.totalPages)
        setUserTotal(data.pagination.total)
      }
    } catch (error) {
      addToast('error', 'Failed to fetch students')
    }
  }

  useEffect(() => {
    if (batchIdentifier) {
      fetchBatch()
    }
  }, [batchIdentifier])

  useEffect(() => {
    if (batch) {
      fetchUsers()
      setIsLoading(false)
    }
  }, [batch?.id])

  useEffect(() => {
    if (batch?.id) {
      fetchUsers()
    }
  }, [userSearch, userPage, batch?.id])

  const handleDelete = async () => {
    if (!batch) return
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/v1/admin/batches/${batch.id}`, {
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

  const userColumns = [
    {
      key: 'username',
      header: 'Username',
      render: (user: User) => (
        <Link
          href={`/dashboard/students/${user.id}`}
          className="font-medium text-orange-600 hover:text-orange-700"
        >
          {user.username}
        </Link>
      ),
    },
    {
      key: 'name',
      header: 'Name',
      render: (user: User) => (
        <span className="text-gray-500">{user.name || '-'}</span>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (user: User) => (
        <span className="text-gray-500">{user.email || '-'}</span>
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-600 font-medium">Students</p>
          <p className="text-2xl font-bold text-blue-900 mt-1">
            {batch._count?.users || 0}
          </p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Enrolled Students</h2>
            <SearchInput
              value={userSearch}
              onChange={setUserSearch}
              placeholder="Search students..."
              className="max-w-md"
            />
            <DataTable
              columns={userColumns}
              data={users}
              keyExtractor={(s) => s.id}
              emptyMessage="No students found in this batch."
            />
            <Pagination
              currentPage={userPage}
              totalPages={userTotalPages}
              onPageChange={setUserPage}
              totalItems={userTotal}
              itemsPerPage={limit}
            />
          </div>
        </CardContent>
      </Card>

      {/* Delete confirmation */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Batch"
        message={`Are you sure you want to delete "${batch.name}"? This action cannot be undone.`}
        confirmText="Delete"
        isLoading={isDeleting}
        variant="danger"
      />
    </div>
  )
}
