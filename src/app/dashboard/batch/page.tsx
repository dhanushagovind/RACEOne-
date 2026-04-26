'use client'

import { FormEvent, useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { SearchInput } from '@/components/ui/SearchInput'
import { DataTable } from '@/components/ui/DataTable'
import { useToast } from '@/components/ui/Toast'

type BatchRow = {
  id: number
  name: string
  description: string | null
  createdAt: string
  studentCount: number
}

export default function BatchesPage() {
  const { addToast } = useToast()
  const [batches, setBatches] = useState<BatchRow[]>([])
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })

  const fetchBatches = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      const response = await fetch(`/api/v1/admin/batches?${params.toString()}`)
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch batches')
      }

      setBatches(data.data || [])
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to fetch batches')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchBatches()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault()
    if (!form.name.trim()) {
      addToast('error', 'Batch name is required')
      return
    }

    setIsCreating(true)
    try {
      const response = await fetch('/api/v1/admin/batches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim(),
        }),
      })
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to create batch')
      }

      addToast('success', 'Batch created')
      setForm({ name: '', description: '' })
      fetchBatches()
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to create batch')
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Batches</h1>
        <p className="text-sm text-gray-500 mt-1">Create and organize student cohorts for CAPSTONE tracking.</p>
      </div>

      <Card>
        <CardHeader className="border-b-0 bg-white">
          <CardTitle>Create Batch</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Batch Name"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Ex: CSE-2026-A"
              required
            />
            <Input
              label="Description"
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Optional"
            />
            <div className="flex items-end">
              <Button type="submit" isLoading={isCreating} className="w-full md:w-auto">
                Add Batch
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search batches..."
          className="max-w-md"
        />
      </div>

      <Card>
        <DataTable
          columns={[
            {
              key: 'name',
              header: 'Batch Name',
              render: (row: BatchRow) => (
                <a href={`/dashboard/batch/${row.name}`} className="font-bold text-blue-600 hover:text-blue-800 hover:underline">
                  {row.name}
                </a>
              ),
            },
            {
              key: 'description',
              header: 'Description',
              render: (row: BatchRow) => <span className="text-gray-600">{row.description || '-'}</span>,
            },
            {
              key: 'studentCount',
              header: 'Students',
              render: (row: BatchRow) => <span className="text-gray-700">{row.studentCount}</span>,
            },
            {
              key: 'createdAt',
              header: 'Created',
              render: (row: BatchRow) => (
                <span className="text-gray-500">{new Date(row.createdAt).toLocaleDateString()}</span>
              ),
            },
          ]}
          data={batches}
          keyExtractor={(row) => row.id}
          isLoading={isLoading}
          emptyMessage="No batches found."
        />
      </Card>
    </div>
  )
}
