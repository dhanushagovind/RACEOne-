import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, CheckCircle2, Circle, Clock, Download, ExternalLink, GraduationCap, FileText } from 'lucide-react'
import prisma from '@/lib/db'

export const dynamic = 'force-dynamic'

export default async function StudentProfileView({ params }: { params: { id: string } }) {
  const userId = parseInt(params.id, 10)
  if (isNaN(userId)) return notFound()

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      capstoneProjects: {
        orderBy: { capstoneLevel: 'asc' },
        include: {
          reviewComments: { orderBy: { createdAt: 'desc' } }
        }
      },
      publication: true,
      batch: true
    }
  })

  if (!user) return notFound()

  const cap1 = user.capstoneProjects.find(p => p.capstoneLevel === 1)
  const cap2 = user.capstoneProjects.find(p => p.capstoneLevel === 2)
  const pub = user.publication

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/students" className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
              {user.username}
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-sm font-medium text-slate-600">
                {user.role}
              </span>
            </h1>
            <p className="text-sm font-medium text-slate-500 mt-1">
              Batch: {user.batch?.name || 'Unassigned'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Capstone 1 */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 bg-orange-50/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                <span className="font-black text-lg">1</span>
              </div>
              <div>
                <h2 className="font-bold text-slate-900">Capstone 1</h2>
                <p className="text-xs font-bold text-orange-600">{cap1?.projectType || 'Not Started'}</p>
              </div>
            </div>
            {cap1?.vivaScheduledAt && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
          </div>
          
          <div className="p-5 space-y-6 flex-1">
            {!cap1 ? (
              <div className="text-center py-10 text-slate-400 font-medium">No Capstone 1 submission yet.</div>
            ) : (
              <>
                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase mb-2">Proposal Details</h3>
                  <p className="font-bold text-slate-900 text-lg leading-tight mb-2">{cap1.title}</p>
                  <p className="text-sm text-slate-600 line-clamp-3">{cap1.abstract}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold ${cap1.reviewStatus === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                      Proposal: {cap1.reviewStatus}
                    </span>
                    {cap1.documentPath && (
                      <Link href={`/api/downloads?path=${cap1.documentPath}`} className="flex items-center gap-1 text-[10px] font-bold bg-blue-50 text-blue-600 px-2 py-1 rounded">
                        <Download className="w-3 h-3" /> PDF
                      </Link>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase mb-2">Mentor Assignment</h3>
                  {cap1.mentorName ? (
                    <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center">
                        {cap1.mentorName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{cap1.mentorName}</p>
                        <p className="text-[10px] text-slate-500 font-bold">{cap1.mentorTeam}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400 italic">Not assigned yet.</p>
                  )}
                </div>

                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase mb-2">Report & Links</h3>
                  <div className="flex flex-col gap-2">
                    <span className={`self-start px-2 py-1 rounded text-[10px] font-bold ${cap1.reportStatus === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                      Report: {cap1.reportStatus}
                    </span>
                    {cap1.reportGithubLink && (
                      <a href={cap1.reportGithubLink} target="_blank" rel="noreferrer" className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1">
                        <ExternalLink className="w-3 h-3" /> GitHub Repository
                      </a>
                    )}
                    {cap1.reportLiveLink && (
                      <a href={cap1.reportLiveLink} target="_blank" rel="noreferrer" className="text-xs font-bold text-purple-600 hover:underline flex items-center gap-1">
                        <ExternalLink className="w-3 h-3" /> Live Project
                      </a>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase mb-2">Viva</h3>
                  {cap1.vivaScheduledAt ? (
                    <div className="bg-pink-50 p-3 rounded-xl border border-pink-100">
                      <p className="text-sm font-bold text-pink-700">{new Date(cap1.vivaScheduledAt).toLocaleString()}</p>
                      {cap1.vivaNotes && <p className="text-xs text-slate-700 mt-1">{cap1.vivaNotes}</p>}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400 italic">Not scheduled yet.</p>
                  )}
                </div>
              </>
            )}
          </div>
          {cap1 && (
            <div className="p-4 bg-slate-50 border-t border-slate-100">
              <Link href={`/dashboard/reviews/${cap1.id}`} className="w-full block text-center py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 transition">
                Manage Capstone 1
              </Link>
            </div>
          )}
        </div>

        {/* Capstone 2 */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 bg-blue-50/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                <span className="font-black text-lg">2</span>
              </div>
              <div>
                <h2 className="font-bold text-slate-900">Capstone 2</h2>
                <p className="text-xs font-bold text-blue-600">{cap2?.projectType || 'Not Started'}</p>
              </div>
            </div>
            {cap2?.vivaScheduledAt && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
          </div>
          
          <div className="p-5 space-y-6 flex-1">
            {!cap2 ? (
              <div className="text-center py-10 text-slate-400 font-medium">No Capstone 2 submission yet.</div>
            ) : (
              <>
                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase mb-2">Proposal Details</h3>
                  <p className="font-bold text-slate-900 text-lg leading-tight mb-2">{cap2.title}</p>
                  <p className="text-sm text-slate-600 line-clamp-3">{cap2.abstract}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold ${cap2.reviewStatus === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                      Proposal: {cap2.reviewStatus}
                    </span>
                    {cap2.documentPath && (
                      <Link href={`/api/downloads?path=${cap2.documentPath}`} className="flex items-center gap-1 text-[10px] font-bold bg-blue-50 text-blue-600 px-2 py-1 rounded">
                        <Download className="w-3 h-3" /> PDF
                      </Link>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase mb-2">Mentor Assignment</h3>
                  {cap2.mentorName ? (
                    <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center">
                        {cap2.mentorName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{cap2.mentorName}</p>
                        <p className="text-[10px] text-slate-500 font-bold">{cap2.mentorTeam}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400 italic">Not assigned yet.</p>
                  )}
                </div>

                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase mb-2">Report & Links</h3>
                  <div className="flex flex-col gap-2">
                    <span className={`self-start px-2 py-1 rounded text-[10px] font-bold ${cap2.reportStatus === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                      Report: {cap2.reportStatus}
                    </span>
                    {cap2.reportGithubLink && (
                      <a href={cap2.reportGithubLink} target="_blank" rel="noreferrer" className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1">
                        <ExternalLink className="w-3 h-3" /> GitHub Repository
                      </a>
                    )}
                    {cap2.reportLiveLink && (
                      <a href={cap2.reportLiveLink} target="_blank" rel="noreferrer" className="text-xs font-bold text-purple-600 hover:underline flex items-center gap-1">
                        <ExternalLink className="w-3 h-3" /> Live Project
                      </a>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase mb-2">Viva</h3>
                  {cap2.vivaScheduledAt ? (
                    <div className="bg-pink-50 p-3 rounded-xl border border-pink-100">
                      <p className="text-sm font-bold text-pink-700">{new Date(cap2.vivaScheduledAt).toLocaleString()}</p>
                      {cap2.vivaNotes && <p className="text-xs text-slate-700 mt-1">{cap2.vivaNotes}</p>}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400 italic">Not scheduled yet.</p>
                  )}
                </div>
              </>
            )}
          </div>
          {cap2 && (
            <div className="p-4 bg-slate-50 border-t border-slate-100">
              <Link href={`/dashboard/reviews/${cap2.id}`} className="w-full block text-center py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 transition">
                Manage Capstone 2
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Publication */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row">
        <div className="p-5 md:w-1/3 border-b md:border-b-0 md:border-r border-slate-100 bg-purple-50/30">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Publication</h2>
              <p className="text-xs font-bold text-purple-600">{pub?.status || 'Not Started'}</p>
            </div>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            The student must choose either Capstone 1 or Capstone 2 to convert into a publishable research paper.
          </p>
        </div>
        <div className="p-5 md:w-2/3 flex-1 flex flex-col justify-center">
           {!pub ? (
             <div className="text-center text-slate-400 font-medium">No publication details submitted yet.</div>
           ) : (
             <div className="space-y-4">
               <div>
                  <p className="text-xs font-bold text-slate-500 uppercase mb-1">Paper Title</p>
                  <p className="font-bold text-slate-900">{pub.paperTitle || 'Untitled'}</p>
               </div>
               <div className="grid grid-cols-2 gap-4">
                 <div>
                    <p className="text-xs font-bold text-slate-500 uppercase mb-1">Conference</p>
                    <p className="font-bold text-slate-700 text-sm">{pub.conferenceName || 'N/A'}</p>
                 </div>
                 <div>
                    <p className="text-xs font-bold text-slate-500 uppercase mb-1">Link</p>
                    {pub.paperLink ? (
                      <a href={pub.paperLink} className="font-bold text-blue-600 text-sm hover:underline flex items-center gap-1"><ExternalLink className="w-3 h-3" /> View Paper</a>
                    ) : (
                      <p className="font-bold text-slate-400 text-sm">N/A</p>
                    )}
                 </div>
               </div>
             </div>
           )}
        </div>
      </div>
    </div>
  )
}
