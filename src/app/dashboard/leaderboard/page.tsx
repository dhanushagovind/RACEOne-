'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Trophy, CheckCircle2, Clock, CircleDot, AlertCircle } from 'lucide-react'
import Link from 'next/link'

type StatusInfo = {
  text: string
  color: 'gray' | 'yellow' | 'red' | 'blue' | 'purple' | 'green'
}

type LeaderboardRow = {
  id: number
  username: string
  batchName: string
  cap1: StatusInfo
  cap2: StatusInfo
  publication: StatusInfo
}

const colorMap = {
  gray: 'bg-slate-100 text-slate-400 border-slate-200',
  yellow: 'bg-amber-100 text-amber-600 border-amber-200',
  red: 'bg-red-100 text-red-600 border-red-200',
  blue: 'bg-blue-100 text-blue-600 border-blue-200',
  purple: 'bg-purple-100 text-purple-600 border-purple-200',
  green: 'bg-emerald-100 text-emerald-600 border-emerald-200',
}

const iconMap = {
  gray: <CircleDot className="w-4 h-4" />,
  yellow: <Clock className="w-4 h-4" />,
  red: <AlertCircle className="w-4 h-4" />,
  blue: <Clock className="w-4 h-4" />,
  purple: <Clock className="w-4 h-4" />,
  green: <CheckCircle2 className="w-4 h-4" />,
}

function StatusCell({ info }: { info: StatusInfo }) {
  return (
    <div className="group relative flex justify-center cursor-help">
      <div className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-300 ${colorMap[info.color]} group-hover:scale-110 shadow-sm`}>
        {iconMap[info.color]}
      </div>
      
      {/* Tooltip */}
      <div className="absolute bottom-full mb-2 hidden group-hover:block z-10 w-max">
        <div className="bg-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-xl animate-in fade-in slide-in-from-bottom-1">
          {info.text}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
        </div>
      </div>
    </div>
  )
}

export default function LeaderboardPage() {
  const [data, setData] = useState<LeaderboardRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedBatch, setSelectedBatch] = useState<string>('All')

  const uniqueBatches = Array.from(new Set(data.map(d => d.batchName))).sort()
  const filteredData = selectedBatch === 'All' 
    ? data 
    : data.filter(d => d.batchName === selectedBatch)

  useEffect(() => {
    fetch('/api/v1/leaderboard')
      .then(res => res.json())
      .then(res => {
        if (res.success) setData(res.data)
        setIsLoading(false)
      })
      .catch(() => setIsLoading(false))
  }, [])

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-10">
      {/* Header Section */}
      <div className="space-y-4 mb-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-8 shadow-xl w-full">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-pulse"></div>
          
          <div className="relative z-10 flex flex-col items-center justify-center text-center gap-2">
            <div className="flex items-center gap-4">
              <Trophy className="w-8 h-8 text-orange-400" />
              <h1 className="text-3xl font-black text-white tracking-tight">Capstone Leaderboard</h1>
            </div>
          </div>
        </div>
        <p className="text-slate-500 font-medium text-center">Track your cohort&apos;s journey to graduation.</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-xs uppercase tracking-widest text-slate-500 font-bold">
                  <th className="px-6 py-5 w-20 text-center">Rank</th>
                  <th className="px-6 py-5">Student</th>
                  <th className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <span>Batch</span>
                      <select 
                        value={selectedBatch}
                        onChange={(e) => setSelectedBatch(e.target.value)}
                        className="bg-transparent font-bold text-slate-700 border-none outline-none cursor-pointer hover:bg-slate-200 rounded p-1 text-xs uppercase"
                      >
                        <option value="All">ALL</option>
                        {uniqueBatches.map(b => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                  </th>
                  <th className="px-6 py-5 text-center">Capstone 1</th>
                  <th className="px-6 py-5 text-center">Capstone 2</th>
                  <th className="px-6 py-5 text-center">Publication</th>
                </tr>
              </thead>
              <motion.tbody 
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="divide-y divide-slate-100"
              >
                {filteredData.map((row, index) => (
                  <motion.tr 
                    key={row.id} 
                    variants={itemVariants}
                    className="hover:bg-slate-50 transition-colors group"
                  >
                    <td className="px-6 py-4 text-center">
                      <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 text-slate-500 font-black text-sm">
                        #{index + 1}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center border border-indigo-200">
                          {row.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <Link href={`/dashboard/students/${row.id}`} className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                            {row.username}
                          </Link>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-bold border border-slate-200">
                        {row.batchName}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusCell info={row.cap1} />
                    </td>
                    <td className="px-6 py-4">
                      <StatusCell info={row.cap2} />
                    </td>
                    <td className="px-6 py-4">
                      <StatusCell info={row.publication} />
                    </td>
                  </motion.tr>
                ))}
                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-20 text-center text-slate-400 font-medium">
                      No students found.
                    </td>
                  </tr>
                )}
              </motion.tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
