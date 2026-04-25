'use client'

import { useState, useEffect } from 'react'
import { CheckCircle2, ChevronDown, ChevronUp, Lock } from 'lucide-react'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'

export function StudentPublicationManager() {
  const { addToast } = useToast()
  const [loading, setLoading] = useState(true)
  const [projects, setProjects] = useState<any[]>([])
  const [publication, setPublication] = useState<any>(null)
  
  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const res = await fetch('/api/projects/all')
      const data = await res.json()
      if (data.success) {
        setProjects(data.data.projects)
        setPublication(data.data.publication)
      }
    } catch {
      addToast('error', 'Failed to fetch data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="text-center p-10">Loading...</div>

  // A student can only publish if Capstone 1 is APPROVED
  const cap1 = projects.find(p => p.capstone_level === 1)
  const publicationUnlocked = cap1?.review_status === 'APPROVED'

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-20">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 border-b border-gray-100 pb-3 mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Publication Tracking</h2>
        </div>

        {!publicationUnlocked ? (
          <div className="flex flex-col items-center justify-center h-48 text-gray-400">
            <Lock className="w-12 h-12 mb-4 text-gray-200" />
            <p className="text-sm font-medium">Complete Capstone 1 to unlock publication details.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-2">Publish Your Research</h3>
              <p className="text-sm text-slate-600 mb-6">
                You are now eligible to convert your Capstone into a publishable research paper.
              </p>
              
              <div className="p-4 border border-dashed border-purple-200 rounded-lg bg-white space-y-4">
                {publication ? (
                  <>
                    <p className="text-sm font-bold text-purple-700">Status: {publication.status}</p>
                    <p className="text-sm text-slate-700">Title: {publication.paper_title}</p>
                    <p className="text-sm text-slate-700">Conference: {publication.conference_name}</p>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-purple-700">The publication tracking form will be available here shortly. (Development in Progress)</p>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
