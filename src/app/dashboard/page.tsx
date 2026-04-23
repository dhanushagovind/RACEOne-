'use client'

import { ChangeEvent, DragEvent, FormEvent, useEffect, useMemo, useState } from 'react'
import { Check, CheckCircle2, FileText, Info, Lock, UploadCloud, X } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { CURATED_RACE_PROJECTS, RACE_DOMAINS, type RaceDomain } from '@/lib/curated-projects'

type ProjectType = 'SPONSORED' | 'RACE' | 'OTHERS'

const PROJECT_OPTIONS: Array<{ label: string; value: ProjectType }> = [
  { label: 'Sponsored', value: 'SPONSORED' },
  { label: 'RACE', value: 'RACE' },
  { label: 'Others', value: 'OTHERS' },
]

type RaceFilterTab = 'AI' | 'CS' | 'CAS' | 'BA'

const FILTER_TAB_TO_DOMAIN: Record<RaceFilterTab, RaceDomain> = {
  AI: 'Artificial Intelligence',
  CS: 'Cyber Security',
  CAS: 'Cloud Architecture and Security',
  BA: 'Business Analytics',
}

const DOMAIN_TO_FILTER_TAB: Record<RaceDomain, RaceFilterTab> = {
  'Artificial Intelligence': 'AI',
  'Cyber Security': 'CS',
  'Cloud Architecture and Security': 'CAS',
  'Business Analytics': 'BA',
}

export default function DashboardPage() {
  const { addToast } = useToast()

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [selectedTab, setSelectedTab] = useState<'CAPSTONE_1' | 'CAPSTONE_2' | 'PUBLICATION'>('CAPSTONE_1')

  const [projectType, setProjectType] = useState<ProjectType>('OTHERS')
  const [raceProjectDomain, setRaceProjectDomain] = useState<string>('')
  const [raceProjectTitle, setRaceProjectTitle] = useState<string>('')
  const [raceFilterTab, setRaceFilterTab] = useState<RaceFilterTab>('AI')
  const [raceInfoOpen, setRaceInfoOpen] = useState(false)
  const [sponsorName, setSponsorName] = useState('')
  const [sponsorContact, setSponsorContact] = useState('')
  const [sponsorReference, setSponsorReference] = useState('')

  const [title, setTitle] = useState('')
  const [abstract, setAbstract] = useState('')
  const [tags, setTags] = useState('')
  const [keywords, setKeywords] = useState('')

  const [documentFile, setDocumentFile] = useState<File | null>(null)
  const [existingDocumentName, setExistingDocumentName] = useState<string>('')
  const [existingDocumentSize, setExistingDocumentSize] = useState<number | null>(null)
  const [isCapstone1Complete, setIsCapstone1Complete] = useState(false)

  const activeDocument = useMemo(() => {
    if (documentFile) {
      return {
        name: documentFile.name,
        size: documentFile.size,
      }
    }

    if (existingDocumentName) {
      return {
        name: existingDocumentName,
        size: existingDocumentSize || 0,
      }
    }

    return null
  }, [documentFile, existingDocumentName, existingDocumentSize])

  const availableRaceProjects = useMemo(() => {
    if (!raceProjectDomain || !RACE_DOMAINS.includes(raceProjectDomain as RaceDomain)) {
      return []
    }
    return CURATED_RACE_PROJECTS[raceProjectDomain as RaceDomain]
  }, [raceProjectDomain])

  const selectedRaceProject = useMemo(() => {
    return availableRaceProjects.find((project) => project.title === raceProjectTitle) || null
  }, [availableRaceProjects, raceProjectTitle])

  const infoProject = selectedRaceProject

  useEffect(() => {
    const loadSubmission = async () => {
      try {
        const response = await fetch('/api/capstone1/submission')
        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Failed to load submission')
        }

        if (!data.data) return

        const submission = data.data
        setProjectType(submission.projectType || 'OTHERS')
        setRaceProjectDomain(submission.raceProjectDomain || '')
        if (submission.raceProjectDomain && RACE_DOMAINS.includes(submission.raceProjectDomain as RaceDomain)) {
          setRaceFilterTab(DOMAIN_TO_FILTER_TAB[submission.raceProjectDomain as RaceDomain])
        }
        setRaceProjectTitle(submission.raceProjectTitle || '')
        setSponsorName(submission.sponsorName || '')
        setSponsorContact(submission.sponsorContact || '')
        setSponsorReference(submission.sponsorReference || '')
        setTitle(submission.title || '')
        setAbstract(submission.abstract || '')
        setTags(Array.isArray(submission.tags) ? submission.tags.join(', ') : '')
        setKeywords(Array.isArray(submission.keywords) ? submission.keywords.join(', ') : '')
        setExistingDocumentName(submission.documentName || '')
        setExistingDocumentSize(submission.documentSize || null)
        setIsCapstone1Complete(Boolean(submission.title && submission.abstract))
      } catch (error) {
        addToast('error', error instanceof Error ? error.message : 'Could not load CAPSTONE 1 details')
      } finally {
        setIsLoading(false)
      }
    }

    loadSubmission()
  }, [addToast])

  const onFileSelected = (file: File | null) => {
    if (!file) return

    const maxBytes = 15 * 1024 * 1024
    if (file.size > maxBytes) {
      addToast('error', 'File too large. Please upload a file under 15MB.')
      return
    }

    setDocumentFile(file)
    addToast('success', `${file.name} added`)
  }

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null
    onFileSelected(file)
  }

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files?.[0] || null
    onFileSelected(file)
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    if (projectType === 'SPONSORED' && !sponsorName.trim()) {
      addToast('error', 'Sponsor name is required for sponsored projects')
      return
    }

    if (projectType === 'RACE' && !raceProjectDomain) {
      addToast('error', 'Please select a RACE project domain')
      return
    }

    if (projectType === 'RACE' && !raceProjectTitle) {
      addToast('error', 'Please select a curated RACE project')
      return
    }

    if (projectType !== 'RACE' && !title.trim()) {
      addToast('error', 'Title is required')
      return
    }

    if (projectType !== 'RACE' && !abstract.trim()) {
      addToast('error', 'Abstract is required')
      return
    }

    setIsSaving(true)

    try {
      const formData = new FormData()
      formData.set('projectType', projectType)
      formData.set('raceProjectDomain', raceProjectDomain)
      formData.set('raceProjectTitle', raceProjectTitle)
      formData.set('sponsorName', sponsorName)
      formData.set('sponsorContact', sponsorContact)
      formData.set('sponsorReference', sponsorReference)
      formData.set('title', title)
      formData.set('abstract', abstract)
      formData.set('tags', tags)
      formData.set('keywords', keywords)

      if (documentFile) {
        formData.set('document', documentFile)
      }

      const response = await fetch('/api/capstone1/submission', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to save CAPSTONE 1 details')
      }

      if (documentFile) {
        setExistingDocumentName(documentFile.name)
        setExistingDocumentSize(documentFile.size)
        setDocumentFile(null)
      }

      setIsCapstone1Complete(true)
      addToast('success', data.message || 'Saved successfully')
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to save details')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      </div>

      <div className="flex justify-center py-1">
        <div className="inline-flex items-center gap-3 md:gap-4 text-sm md:text-base font-semibold border border-gray-300 rounded-xl px-4 py-2 bg-white">
          <button
            type="button"
            onClick={() => setSelectedTab('CAPSTONE_1')}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-colors ${
              isCapstone1Complete
                ? 'text-green-700 bg-green-50 border-green-200'
                : 'text-orange-700 bg-orange-50 border-orange-200'
            }`}
          >
            {isCapstone1Complete && <CheckCircle2 className="w-4 h-4" />}
            <span>CAPSTONE 1</span>
          </button>

          <span className="text-gray-400">{'>'}</span>

          <button
            type="button"
            onClick={() => {
              setSelectedTab('CAPSTONE_2')
              addToast('info', 'Complete capstone 1 to move to capstone 2')
            }}
            className="inline-flex items-center gap-2 text-gray-500 px-2.5 py-1.5 rounded-lg border border-transparent hover:border-gray-300 hover:bg-gray-50 transition-colors"
          >
            <Lock className="w-4 h-4" />
            <span>CAPSTONE 2</span>
          </button>

          <span className="text-gray-400">{'>'}</span>

          <button
            type="button"
            onClick={() => {
              setSelectedTab('PUBLICATION')
              addToast('info', 'Publication is locked until you complete Capstone 1 and Capstone 2')
            }}
            className="inline-flex items-center gap-2 text-gray-500 px-2.5 py-1.5 rounded-lg border border-transparent hover:border-gray-300 hover:bg-gray-50 transition-colors"
          >
            <Lock className="w-4 h-4" />
            <span>PUBLICATION</span>
          </button>
        </div>
      </div>

      <Card>
        <CardHeader className="border-b-0 bg-white">
          <CardTitle>CAPSTONE 1 Submission</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
              <p className="text-sm font-medium text-gray-700">Do you have a project?</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PROJECT_OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className={`flex items-center gap-2 rounded-lg border px-4 py-3 cursor-pointer transition-colors ${
                      projectType === option.value
                        ? 'border-orange-500 bg-orange-50 text-orange-700'
                        : 'border-gray-300 hover:border-orange-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="projectType"
                      className="accent-orange-500"
                      value={option.value}
                      checked={projectType === option.value}
                      onChange={() => {
                        setProjectType(option.value)
                        if (option.value === 'RACE') {
                          setDocumentFile(null)
                          setExistingDocumentName('')
                          setExistingDocumentSize(null)
                        } else {
                          setRaceProjectDomain('')
                          setRaceProjectTitle('')
                          setRaceInfoOpen(false)
                        }
                      }}
                    />
                    <span className="text-sm font-medium">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {projectType === 'SPONSORED' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Sponsor Name"
                  value={sponsorName}
                  onChange={(e) => setSponsorName(e.target.value)}
                  placeholder="Ex: ABC Tech Labs"
                  required
                />
                <Input
                  label="Sponsor Contact"
                  value={sponsorContact}
                  onChange={(e) => setSponsorContact(e.target.value)}
                  placeholder="Mentor or contact details"
                />
                <div className="md:col-span-2">
                  <Input
                    label="Reference / Notes"
                    value={sponsorReference}
                    onChange={(e) => setSponsorReference(e.target.value)}
                    placeholder="Any sponsor reference, MoU id, coordinator details"
                  />
                </div>
              </div>
            )}

            {projectType === 'RACE' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Filter Domains
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(FILTER_TAB_TO_DOMAIN) as RaceFilterTab[]).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => {
                          const domain = FILTER_TAB_TO_DOMAIN[tab]
                          setRaceFilterTab(tab)
                          setRaceProjectDomain(domain)
                          setRaceProjectTitle('')
                          setRaceInfoOpen(false)
                        }}
                        className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors ${
                          raceFilterTab === tab
                            ? 'bg-orange-50 text-orange-700 border-orange-300'
                            : 'bg-white text-gray-600 border-gray-300 hover:border-orange-300 hover:text-orange-700'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Curated Projects ({FILTER_TAB_TO_DOMAIN[raceFilterTab]})
                  </p>
                  <div className="space-y-2">
                    {CURATED_RACE_PROJECTS[FILTER_TAB_TO_DOMAIN[raceFilterTab]].map((project) => {
                      const isSelected =
                        raceProjectDomain === FILTER_TAB_TO_DOMAIN[raceFilterTab] &&
                        raceProjectTitle === project.title

                      return (
                        <div
                          key={project.title}
                          className={`rounded-lg border px-3 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
                            isSelected ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-white'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">{project.title}</p>
                            <p className="text-xs text-gray-500 mt-1 truncate">
                              {project.tags.join(', ')}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              title="Info"
                              aria-label="Info"
                              className="px-2.5"
                              onClick={() => {
                                setRaceProjectDomain(FILTER_TAB_TO_DOMAIN[raceFilterTab])
                                setRaceProjectTitle(project.title)
                                setRaceInfoOpen(true)
                              }}
                            >
                              <Info className="w-4 h-4" />
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              title={isSelected ? 'Unselect' : 'Select'}
                              aria-label={isSelected ? 'Unselect' : 'Select'}
                              className="px-2.5"
                              onClick={() => {
                                const domain = FILTER_TAB_TO_DOMAIN[raceFilterTab]
                                const currentlySelected =
                                  raceProjectDomain === domain && raceProjectTitle === project.title

                                if (currentlySelected) {
                                  setRaceProjectTitle('')
                                  setRaceInfoOpen(false)
                                } else {
                                  setRaceProjectDomain(domain)
                                  setRaceProjectTitle(project.title)
                                }
                              }}
                            >
                              {isSelected ? <X className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {!raceProjectTitle && (
                  <p className="text-xs text-orange-700 bg-orange-50 border border-orange-200 rounded-lg px-3 py-2">
                    Select one curated project to continue submission.
                  </p>
                )}
              </div>
            )}

            {projectType !== 'RACE' && (
              <div className="grid grid-cols-1 gap-4">
                <Input
                  label="Project Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter your project title"
                  required
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Abstract <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={abstract}
                    onChange={(e) => setAbstract(e.target.value)}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Write your project abstract"
                    required
                  />
                </div>

                <Input
                  label="Tags"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="AI, Healthcare, NLP"
                  helperText="Comma-separated"
                />

                <Input
                  label="Keywords"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="classification, deep-learning, prototype"
                  helperText="Comma-separated"
                />
              </div>
            )}

            {projectType !== 'RACE' && (
              <div>
                <label
                  onDragOver={(event) => {
                    event.preventDefault()
                    setIsDragging(true)
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
                    isDragging
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-300 hover:border-orange-400 hover:bg-orange-50/40'
                  }`}
                >
                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.zip"
                    onChange={handleFileInputChange}
                  />
                  <UploadCloud className="w-8 h-8 text-orange-500 mb-2" />
                  <p className="text-sm font-medium text-gray-800">Drag & drop your document here</p>
                  <p className="text-xs text-gray-500 mt-1">or click to browse (Max 15MB)</p>
                </label>

                {activeDocument && (
                  <div className="mt-3 p-3 rounded-lg bg-gray-50 border border-gray-200 flex items-center gap-3">
                    <FileText className="w-5 h-5 text-gray-500" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{activeDocument.name}</p>
                      <p className="text-xs text-gray-500">{Math.max(1, Math.round(activeDocument.size / 1024))} KB</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end">
              <Button type="submit" isLoading={isSaving}>
                Save CAPSTONE 1
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Modal
        isOpen={raceInfoOpen && Boolean(infoProject)}
        onClose={() => setRaceInfoOpen(false)}
        title="Curated Project Details"
        size="lg"
      >
        {infoProject && (
          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500">Title</p>
              <p className="text-sm font-semibold text-gray-900 mt-1">{infoProject.title}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500">Abstract</p>
              <p className="text-sm text-gray-800 mt-1 leading-relaxed">{infoProject.abstract}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">Tags</p>
                <p className="text-sm text-gray-800 mt-1">{infoProject.tags.join(', ')}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">Keywords</p>
                <p className="text-sm text-gray-800 mt-1">{infoProject.keywords.join(', ')}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
