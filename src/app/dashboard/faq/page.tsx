'use client'

import { CircleHelp } from 'lucide-react'

export default function FaqPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      <div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
            <CircleHelp className="w-5 h-5 text-orange-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">FAQ & Guidelines</h1>
        </div>
        <p className="text-slate-500 mt-2">Find answers to common questions regarding the Capstone process.</p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-100 pb-3">Capstone Process FAQ</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 hover:shadow-md transition-shadow">
            <h3 className="text-base font-bold text-slate-900 mb-1">Proposal Submission</h3>
            <p className="text-sm text-slate-600 leading-relaxed">Submit your CAPSTONE 1 idea, abstract, and proposal document. You must wait for admin approval before moving to the next phase.</p>
          </div>
          
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 hover:shadow-md transition-shadow">
            <h3 className="text-base font-bold text-slate-900 mb-1">Mentor Assigned</h3>
            <p className="text-sm text-slate-600 leading-relaxed">Once your proposal is approved, an admin will assign mentor details to your project. This unlocks the Capstone 2 phase.</p>
          </div>
          
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 hover:shadow-md transition-shadow">
            <h3 className="text-base font-bold text-slate-900 mb-1">Report & PPT</h3>
            <p className="text-sm text-slate-600 leading-relaxed">During Capstone 2, you must upload your final report, PPT presentation, and any other required assets for final review.</p>
          </div>
          
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 hover:shadow-md transition-shadow">
            <h3 className="text-base font-bold text-slate-900 mb-1">Viva</h3>
            <p className="text-sm text-slate-600 leading-relaxed">After your report is accepted, the admin schedules your Viva. Once the Viva is completed, your CAPSTONE officially closes.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
