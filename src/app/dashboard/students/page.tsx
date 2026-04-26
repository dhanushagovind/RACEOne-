'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { SearchInput } from '@/components/ui/SearchInput'
import { useToast } from '@/components/ui/Toast'

type BatchOption = {
  id: number
  name: string
}

type StudentRow = {
  id: number
  username: string
  createdAt: string
  batchId: number | null
  batch: { id: number; name: string } | null
}

export default function StudentsPage() {
  const { addToast } = useToast()
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [students, setStudents] = useState<StudentRow[]>([])
  const [batches, setBatches] = useState<BatchOption[]>([])
  const [updatingId, setUpdatingId] = useState<number | null>(null)

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)

      const response = await fetch(`/api/v1/admin/students?${params.toString()}`)
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch students')
      }

      setStudents(data.data?.students || [])
      setBatches(data.data?.batches || [])
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to fetch students')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  const assignBatch = async (studentId: number, batchIdRaw: string) => {
    setUpdatingId(studentId)
    try {
      const batchId = batchIdRaw ? Number(batchIdRaw) : null
      const response = await fetch(`/api/v1/admin/students/${studentId}/batch`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ batchId }),
      })
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to update batch')
      }

      setStudents((prev) =>
        prev.map((student) =>
          student.id === studentId
            ? {
                ...student,
                batchId: batchId,
                batch: batchId ? batches.find((batch) => batch.id === batchId) || null : null,
              }
            : student
        )
      )

      addToast('success', 'Batch assignment updated')
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to update batch')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Students</h1>
        <p className="text-sm text-gray-500 mt-1">Assign students to batches for capstone tracking.</p>
      </div>

      <div className="flex gap-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search student usernames..."
          className="max-w-md"
        />
      </div>

      <Card>
        <DataTable
          columns={[
            {
              key: 'username',
              header: 'Username',
              render: (row: StudentRow) => (
                <a href={`/dashboard/students/${row.id}`} className="font-bold text-blue-600 hover:text-blue-800 hover:underline">
                  {row.username}
                </a>
              ),
            },
            {
              key: 'batch',
              header: 'Batch',
              render: (row: StudentRow) => (
                <select
                  className="w-full max-w-[220px] px-2 py-1 border border-gray-300 rounded-lg text-sm"
                  value={row.batchId ?? ''}
                  onChange={(e) => assignBatch(row.id, e.target.value)}
                  disabled={updatingId === row.id}
                >
                  <option value="">Unassigned</option>
                  {batches.map((batch) => (
                    <option key={batch.id} value={batch.id}>
                      {batch.name}
                    </option>
                  ))}
                </select>
              ),
            },
            {
              key: 'createdAt',
              header: 'Created',
              render: (row: StudentRow) => (
                <span className="text-gray-500">{new Date(row.createdAt).toLocaleDateString()}</span>
              ),
            },
          ]}
          data={students}
          keyExtractor={(row) => row.id}
          isLoading={isLoading}
          emptyMessage="No students found."
        />
      </Card>
    </div>
  )
}
