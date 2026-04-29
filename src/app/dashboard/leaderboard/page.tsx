'use client'

import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Trophy, Medal, Star, AlertCircle, Search, Download, ChevronDown, CheckCircle2, XCircle } from 'lucide-react'

// Dummy Data matching required API format
type StudentResult = {
  id: string
  name: string
  mentorMarks: number // out of 100
  peerMarks: number // out of 100
  capstoneCompleted: boolean
  avatar?: string
}

const dummyData: StudentResult[] = [
  { id: '1', name: 'Alex Johnson', mentorMarks: 95, peerMarks: 92, capstoneCompleted: true },
  { id: '2', name: 'Sarah Williams', mentorMarks: 88, peerMarks: 90, capstoneCompleted: true },
  { id: '3', name: 'Michael Chen', mentorMarks: 98, peerMarks: 85, capstoneCompleted: true },
  { id: '4', name: 'Emily Davis', mentorMarks: 85, peerMarks: 88, capstoneCompleted: true },
  { id: '5', name: 'Daniel Brown', mentorMarks: 80, peerMarks: 82, capstoneCompleted: true },
  { id: '6', name: 'Jessica Taylor', mentorMarks: 75, peerMarks: 78, capstoneCompleted: true },
  { id: '7', name: 'David Wilson', mentorMarks: 70, peerMarks: 75, capstoneCompleted: true },
  { id: '8', name: 'Sophia Martinez', mentorMarks: 90, peerMarks: 95, capstoneCompleted: false },
  { id: '9', name: 'James Anderson', mentorMarks: 65, peerMarks: 70, capstoneCompleted: false },
  { id: '10', name: 'Olivia Thomas', mentorMarks: 50, peerMarks: 60, capstoneCompleted: false },
  { id: '11', name: 'William Jackson', mentorMarks: 55, peerMarks: 65, capstoneCompleted: false },
  { id: '12', name: 'Ava White', mentorMarks: 40, peerMarks: 55, capstoneCompleted: false },
]

type RankedStudent = StudentResult & {
  score: number
  rank: number
  tag: string
}

export default function LeaderboardPage() {
  // Simulated logged-in user for demonstration
  const currentUserId = '4' // Emily Davis
  
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState<'All' | 'Top 10' | 'Top 50'>('All')
  const [timeframe, setTimeframe] = useState<'Weekly' | 'Monthly' | 'Overall'>('Overall')
  const [showConfetti, setShowConfetti] = useState(true)

  // Hide confetti after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 5000)
    return () => clearTimeout(timer)
  }, [])

  // Calculate final scores and ranks based on logic:
  // Score = Mentor Marks (50%) + Capstone Completion (50%)
  const rankedData = useMemo(() => {
    const calculated = dummyData.map(student => {
      // Assuming 100 max score: 50 max from mentor marks, 50 max from capstone
      const score = (student.mentorMarks * 0.5) + (student.capstoneCompleted ? 50 : 0)
      return { ...student, score }
    })
    
    // Sort students from highest to lowest score
    calculated.sort((a, b) => b.score - a.score)
    
    // Assign ranks and tags dynamically
    return calculated.map((student, index) => {
      const rank = index + 1
      let tag = 'Average'
      if (rank <= 3) tag = 'Top Performer'
      else if (rank >= calculated.length - 2 && calculated.length >= 6) tag = 'Needs Improvement' // bottom 3
      else if (student.score >= 80) tag = 'Consistent Performer'
      
      return { ...student, rank, tag } as RankedStudent
    })
  }, [])

  const filteredData = useMemo(() => {
    let result = rankedData.filter(student => 
      student.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
    
    if (filter === 'Top 10') result = result.slice(0, 10)
    if (filter === 'Top 50') result = result.slice(0, 50)
      
    return result
  }, [rankedData, searchQuery, filter])

  const top3 = rankedData.slice(0, 3)
  const bottom3Ids = new Set(rankedData.slice(-3).map(s => s.id))

  const handleDownload = () => {
    // Dummy handler for downloading CSV/PDF
    alert("Downloading leaderboard PDF/CSV...")
  }

  const currentUserData = rankedData.find(s => s.id === currentUserId)

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 relative">
      {/* Celebration Confetti overlay for rank 1 */}
      <AnimatePresence>
        {showConfetti && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none z-50 overflow-hidden flex justify-center"
          >
            {[...Array(60)].map((_, i) => (
              <motion.div
                key={i}
                className={`absolute w-3 h-3 rounded-full ${['bg-yellow-400', 'bg-red-400', 'bg-blue-400', 'bg-green-400', 'bg-purple-400'][i % 5]}`}
                initial={{ 
                  top: -20, 
                  left: `${Math.random() * 100}%`,
                  rotate: 0 
                }}
                animate={{ 
                  top: '100%', 
                  rotate: 360,
                  left: `${Math.random() * 100}%` 
                }}
                transition={{ 
                  duration: Math.random() * 3 + 2, 
                  ease: "linear", 
                  repeat: Infinity 
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/60 backdrop-blur-xl p-6 rounded-3xl border border-white/40 shadow-xl">
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-3">
            <Trophy className="w-8 h-8 text-yellow-500" />
            Global Leaderboard
          </h1>
          <p className="text-slate-500 mt-1 font-medium">Ranked by Mentor Marks (50%) & Capstone Status (50%)</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-slate-100/80 p-1 rounded-xl flex items-center shadow-inner">
            {['Weekly', 'Monthly', 'Overall'].map((t) => (
              <button 
                key={t}
                onClick={() => setTimeframe(t as any)}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${timeframe === t ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {t}
              </button>
            ))}
          </div>
          <button onClick={handleDownload} className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2.5 rounded-xl font-bold hover:bg-indigo-100 transition-colors">
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search student by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium placeholder:text-slate-400"
          />
        </div>
        <div className="relative min-w-[160px]">
          <select 
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="w-full appearance-none pl-4 pr-10 py-3 rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-bold text-slate-700 cursor-pointer"
          >
            <option value="All">All Students</option>
            <option value="Top 10">Top 10</option>
            <option value="Top 50">Top 50</option>
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Top 3 Performers Podium */}
      {!searchQuery && filter === 'All' && top3.length >= 3 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 pb-4 items-end">
          {/* Rank 2 - Silver */}
          <PodiumCard student={top3[1]} type="silver" />
          {/* Rank 1 - Gold */}
          <PodiumCard student={top3[0]} type="gold" className="md:-mt-8 md:scale-105 z-10" />
          {/* Rank 3 - Bronze */}
          <PodiumCard student={top3[2]} type="bronze" />
        </div>
      )}

      {/* Detailed Leaderboard List */}
      <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-widest text-slate-500 font-bold">
                <th className="px-6 py-5 w-24 text-center">Rank</th>
                <th className="px-6 py-5">Student</th>
                <th className="px-6 py-5 text-center">Capstone Status</th>
                <th className="px-6 py-5 text-center">Mentor Marks</th>
                <th className="px-6 py-5 w-56">Overall Score</th>
                <th className="px-6 py-5 w-48">Performance Tag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredData.map((student) => {
                const isBottom3 = bottom3Ids.has(student.id) && rankedData.length >= 6;
                return (
                  <motion.tr 
                    key={student.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`group transition-all hover:bg-slate-50 ${isBottom3 ? 'bg-red-50/40' : ''}`}
                  >
                    {/* Rank Badge */}
                    <td className="px-6 py-4 text-center">
                      <RankBadge rank={student.rank} />
                    </td>
                    
                    {/* Student Name & Avatar */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border shrink-0 shadow-sm
                          ${student.rank === 1 ? 'bg-yellow-100 text-yellow-700 border-yellow-200' : 
                            student.rank === 2 ? 'bg-slate-100 text-slate-700 border-slate-200' :
                            student.rank === 3 ? 'bg-orange-100 text-orange-700 border-orange-200' :
                            'bg-indigo-50 text-indigo-600 border-indigo-100'}`}
                        >
                          {student.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors flex items-center gap-2">
                            {student.name}
                            {student.rank === 1 && (
                              <span className="text-[10px] bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full border border-yellow-200 font-black flex items-center gap-1 uppercase tracking-wider">
                                <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" /> MVP
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    {/* Capstone Status */}
                    <td className="px-6 py-4 text-center">
                      {student.capstoneCompleted ? (
                        <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 border border-emerald-200 shadow-sm" title="Completed">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                      ) : (
                        <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-red-100 text-red-500 border border-red-200 shadow-sm" title="Incomplete">
                          <XCircle className="w-5 h-5" />
                        </div>
                      )}
                    </td>
                    
                    {/* Marks Breakdown */}
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-600">
                        <span className="text-indigo-600 bg-indigo-50 px-3 py-1 rounded-md border border-indigo-100" title="Mentor Marks">{student.mentorMarks}</span>
                      </div>
                    </td>
                    
                    {/* Progress Bar Score */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${student.score}%` }}
                            transition={{ duration: 1.5, ease: "easeOut" }}
                            className={`h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500`}
                          />
                        </div>
                        <span className="font-black text-slate-700 w-10 text-right">{student.score.toFixed(0)}</span>
                      </div>
                    </td>
                    
                    {/* Performance Tags */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 group/tooltip relative">
                        <span className={`px-3 py-1.5 rounded-lg text-xs font-bold border whitespace-nowrap shadow-sm
                          ${student.tag === 'Top Performer' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                            student.tag === 'Consistent Performer' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                            student.tag === 'Needs Improvement' ? 'bg-red-50 text-red-700 border-red-200' :
                            'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                        >
                          {student.tag}
                        </span>
                        
                        {/* Suggestion Tooltip for Least Performers */}
                        {isBottom3 && (
                          <div className="text-red-400 cursor-help">
                            <AlertCircle className="w-5 h-5 animate-pulse" />
                            <div className="absolute right-0 bottom-full mb-2 hidden group-hover/tooltip:block w-48 z-10">
                              <div className="bg-slate-800 text-white text-xs p-3 rounded-xl shadow-2xl relative font-medium">
                                💡 Suggestion: Complete your Capstone Project to boost your score by 50 points!
                                <div className="absolute top-full right-5 border-4 border-transparent border-t-slate-800"></div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                )
              })}
              {filteredData.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-24 text-center text-slate-400 font-medium">
                    <div className="flex flex-col items-center gap-3">
                      <Search className="w-10 h-10 text-slate-300" />
                      <p>No students found matching your criteria.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Motivational Popup */}
      {currentUserData && (
        <MotivationalPopup student={currentUserData} totalStudents={rankedData.length} />
      )}
    </div>
  )
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <div className="mx-auto w-9 h-9 rounded-full bg-gradient-to-br from-yellow-300 to-yellow-500 text-white font-black flex items-center justify-center shadow-lg shadow-yellow-500/30 ring-2 ring-yellow-200"><Trophy className="w-5 h-5" /></div>
  if (rank === 2) return <div className="mx-auto w-9 h-9 rounded-full bg-gradient-to-br from-slate-300 to-slate-400 text-white font-black flex items-center justify-center shadow-lg shadow-slate-400/30 ring-2 ring-slate-200">2</div>
  if (rank === 3) return <div className="mx-auto w-9 h-9 rounded-full bg-gradient-to-br from-orange-300 to-orange-400 text-white font-black flex items-center justify-center shadow-lg shadow-orange-400/30 ring-2 ring-orange-200">3</div>
  
  return <div className="mx-auto w-9 h-9 rounded-xl bg-slate-100 text-slate-500 font-black flex items-center justify-center text-sm border border-slate-200 shadow-sm">{rank}</div>
}

function PodiumCard({ student, type, className = '' }: { student: RankedStudent, type: 'gold' | 'silver' | 'bronze', className?: string }) {
  const styles = {
    gold: {
      border: 'border-yellow-200',
      bg: 'bg-gradient-to-b from-yellow-50 to-white',
      shadow: 'shadow-yellow-500/20',
      icon: <Trophy className="w-8 h-8 text-yellow-500 drop-shadow-md" />,
      text: 'text-yellow-700',
      badge: 'bg-yellow-500',
      ring: 'ring-yellow-400'
    },
    silver: {
      border: 'border-slate-200',
      bg: 'bg-gradient-to-b from-slate-50 to-white',
      shadow: 'shadow-slate-500/10',
      icon: <Medal className="w-8 h-8 text-slate-400 drop-shadow-md" />,
      text: 'text-slate-700',
      badge: 'bg-slate-400',
      ring: 'ring-slate-300'
    },
    bronze: {
      border: 'border-orange-200',
      bg: 'bg-gradient-to-b from-orange-50 to-white',
      shadow: 'shadow-orange-500/10',
      icon: <Medal className="w-8 h-8 text-orange-400 drop-shadow-md" />,
      text: 'text-orange-700',
      badge: 'bg-orange-400',
      ring: 'ring-orange-300'
    }
  }[type]

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5, scale: 1.02 }}
      className={`relative p-5 rounded-3xl border shadow-xl flex flex-col items-center text-center transition-all ${styles.bg} ${styles.border} ${styles.shadow} ${className}`}
    >
      {type === 'gold' && <div className="absolute -top-5 -right-3 text-4xl animate-bounce drop-shadow-lg z-20">👑</div>}
      
      <div className="mb-3 relative">
        <div className={`w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-xl ring-4 ${styles.ring} z-10 relative`}>
          <span className={`text-2xl font-black ${styles.text}`}>{student.name.charAt(0)}</span>
        </div>
        <div className={`absolute -bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-white text-xs font-black shadow-lg ${styles.badge} z-20 border-2 border-white whitespace-nowrap`}>
          Rank {student.rank}
        </div>
      </div>
      
      <h3 className="font-black text-slate-900 text-lg mt-3">{student.name}</h3>
      <div className="text-slate-500 text-xs font-bold mb-4 flex items-center gap-1 justify-center">
        <Star className={`w-3.5 h-3.5 ${type === 'gold' ? 'fill-yellow-400 text-yellow-400' : 'fill-slate-300 text-slate-300'}`} />
        {student.score} Overall Score
      </div>
      
      <div className="w-full bg-white/80 rounded-xl p-3 border border-slate-100 flex justify-between items-center text-xs backdrop-blur-md shadow-sm">
        <div className="flex flex-col items-center w-1/2 border-r border-slate-200 gap-1">
          <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Mentor</span>
          <span className="font-black text-slate-700 text-lg">{student.mentorMarks}</span>
        </div>
        <div className="flex flex-col items-center w-1/2 gap-1">
          <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Capstone</span>
          {student.capstoneCompleted ? (
            <div className="flex items-center gap-1 text-emerald-600 font-bold">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          ) : (
            <div className="flex items-center gap-1 text-red-500 font-bold">
              <XCircle className="w-5 h-5" />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

function MotivationalPopup({ student, totalStudents }: { student: RankedStudent, totalStudents: number }) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Show immediately when component mounts
    setIsVisible(true)
  }, [])

  const handleClose = () => {
    setIsVisible(false)
  }

  let category = ''
  let message = ''
  let icon = '💡'

  if (student.rank <= 3) {
    category = 'Top Performer'
    message = '🔥 You’re leading the leaderboard! Keep up the amazing work!'
    icon = '🥇'
  } else if (student.rank <= 10) {
    category = 'High Performer'
    message = '👏 Great job! You’re close to the top. Push a little more!'
    icon = '🚀'
  } else if (student.rank > totalStudents * 0.9) { // bottom 10%
    category = 'Needs Improvement'
    message = '⚡ Don’t worry! Focus on your capstone and evaluations — you can improve!'
    icon = '💪'
  } else {
    category = 'Average Performer'
    message = '💡 You’re doing well. Stay consistent to climb higher!'
    icon = '👍'
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div 
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          className="fixed bottom-6 left-8 z-50 max-w-sm w-full bg-white/95 backdrop-blur-xl border border-indigo-100 shadow-2xl rounded-2xl p-5 overflow-hidden"
        >
          {/* animated gradient border effect */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
          
          <button onClick={handleClose} className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 transition-colors z-10">
            <XCircle className="w-5 h-5" />
          </button>
          
          <div className="flex items-start gap-4 mt-2">
            <div className="text-4xl bg-indigo-50 w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border border-indigo-100 shadow-sm">
              {icon}
            </div>
            <div>
              <h4 className="font-black text-slate-900 text-lg flex items-center gap-2">
                Hello, {student.name.split(' ')[0]}!
              </h4>
              <p className="text-slate-600 text-sm mt-1 font-semibold leading-relaxed pr-2">
                {message}
              </p>
              <div className="mt-3 inline-flex items-center bg-slate-100 px-3 py-1 rounded-full text-xs font-bold text-slate-500 border border-slate-200">
                Current Rank: #{student.rank}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
