'use client'

import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Smile, 
  TrendingUp, 
  MessageSquare, 
  Activity,
  Plus,
  Brain,
  Sparkles,
  Target,
  ShieldCheck,
  ArrowRight,
  BookOpen,
  Zap,
} from 'lucide-react'
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts'
import { INSIGHTS_DATA, DASHBOARD_STATS } from '@/lib/static-data'
import { wellnessAPI, insightsAPI } from '@/lib/api'
import { useAppStore } from '@/lib/app-store'
import { useAuthStore } from '@/lib/store'
import { useRouter } from 'next/navigation'

const DashboardStatCard = ({ title, value, sub, icon: Icon, color, delay, trend, onClick }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    onClick={onClick}
    className={`p-8 bg-card rounded-3xl border border-border shadow-sm hover:shadow-md transition-all group ${onClick ? 'cursor-pointer hover:-translate-y-1' : ''}`}
  >
    <div className="flex justify-between items-start mb-6">
      <div className={`p-4 rounded-2xl ${color} bg-opacity-10`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      {trend && (
        <span className="text-xs font-bold text-emerald-500 flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded-lg">
          <TrendingUp size={12} /> {trend}
        </span>
      )}
    </div>
    
    <h3 className="text-muted-foreground text-xs font-bold uppercase tracking-widest mb-1">{title}</h3>
    <div className="flex items-baseline gap-2">
      <span className="text-3xl font-black text-foreground tracking-tight">{value}</span>
      <span className="text-sm font-bold text-muted-foreground">{sub}</span>
    </div>
  </motion.div>
)

export default function DashboardPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const { moodEntries, latestMood, chatSessions, getWellnessScore, getRiskLevel } = useAppStore()

  const [stats, setStats] = useState<any>(DASHBOARD_STATS)
  const [insights, setInsights] = useState<any>(INSIGHTS_DATA)
  const [loading, setLoading] = useState(true)

  // Merge live store data into stats
  const wellnessScore = getWellnessScore()
  const todayChats = chatSessions.filter(
    (cs) => new Date(cs.startedAt).toDateString() === new Date().toDateString()
  ).length
  const riskLevel = getRiskLevel()

  useEffect(() => {
    async function fetchData() {
      try {
        const [sData, iData] = await Promise.all([
           wellnessAPI.dashboard(),
           insightsAPI.get()
        ])
        setStats(sData)
        setInsights(iData)
      } catch (err) {
        console.error("Dashboard fetch failed, using fallback.", err)
      } finally {
        setLoading(false)
      }
    }
    setTimeout(fetchData, 600)
  }, [])

  // Build mood chart from store entries (fallback to static)
  const moodData = moodEntries.length > 0
    ? moodEntries.slice(0, 7).reverse().map((e) => ({
        day: new Date(e.timestamp).toLocaleDateString('en-US', { weekday: 'short' }),
        score: e.score,
      }))
    : (insights?.mood_history ?? []).map((h: any) => ({
        day: new Date(h.date).toLocaleDateString('en-US', { weekday: 'short' }),
        score: h.score,
      }))

  const avgMood = moodEntries.length > 0
    ? (moodEntries.slice(0, 7).reduce((a, b) => a + b.score, 0) / Math.min(moodEntries.length, 7)).toFixed(1)
    : (insights?.weekly_summary?.avg_mood ?? '-')

  const dominantEmotion = latestMood?.mood
    ? latestMood.mood.charAt(0).toUpperCase() + latestMood.mood.slice(1)
    : (insights?.weekly_summary?.dominant_emotion ?? 'Calm')

  const firstName = user?.username?.split('_')[0] ?? user?.username ?? 'there'

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full"
        />
         <p className="text-sm font-bold text-primary animate-pulse ml-4">Syncing your neural profile...</p>
      </div>
    )
  }

  return (
    <div className="p-10 max-w-7xl mx-auto space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <motion.div 
          initial={{ opacity: 0, x: -20 }} 
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-4xl font-black tracking-tight text-foreground mb-2">
            Welcome back, {firstName}! 👋
          </h1>
          <p className="text-muted-foreground font-medium">
            Your emotional wellness is looking{' '}
            <span className={`font-bold ${riskLevel === 'HIGH' ? 'text-red-500' : riskLevel === 'MEDIUM' ? 'text-amber-500' : 'text-primary'}`}>
              {riskLevel === 'HIGH' ? 'needs attention today.' : riskLevel === 'MEDIUM' ? 'moderate today.' : 'improving today.'}
            </span>
          </p>
        </motion.div>
        
        <div className="flex items-center gap-3">
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => router.push('/mood')}
            className="flex items-center gap-3 px-8 py-4 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all"
          >
            <Plus size={20} /> New Check-in
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => router.push('/chat')}
            className="flex items-center gap-3 px-8 py-4 bg-card border border-border text-foreground rounded-2xl font-bold hover:bg-muted transition-all"
          >
            <MessageSquare size={20} /> AI Chat
          </motion.button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <DashboardStatCard 
          title="Average Mood"
          value={`${avgMood}`}
          sub="/ 5.0"
          trend="+12%"
          icon={Smile}
          color="text-primary"
          delay={0}
          onClick={() => router.push('/mood')}
        />
        <DashboardStatCard 
          title="Wellness Score"
          value={wellnessScore}
          sub="/ 100"
          trend={wellnessScore > 70 ? '+5%' : undefined}
          icon={Brain}
          color="text-indigo-400"
          delay={0.1}
          onClick={() => router.push('/insights')}
        />
        <DashboardStatCard 
          title="Dominant Emotion"
          value={dominantEmotion}
          sub=""
          icon={Activity}
          color="text-teal-400"
          delay={0.2}
          onClick={() => router.push('/insights')}
        />
        <DashboardStatCard 
          title="Chat Sessions"
          value={todayChats || stats.active_sessions}
          sub="Today"
          trend={todayChats > 0 ? `+${todayChats}` : undefined}
          icon={MessageSquare}
          color="text-orange-400"
          delay={0.3}
          onClick={() => router.push('/chat')}
        />
      </div>

      {/* Analytics & Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Main Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-8 p-10 bg-card rounded-[2.5rem] border border-border shadow-sm"
        >
          <div className="flex items-center justify-between mb-10">
             <h3 className="text-xl font-bold text-foreground tracking-tight">Emotional Journey</h3>
             <div className="flex gap-2">
               <button 
                 onClick={() => router.push('/insights')}
                 className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-primary hover:bg-primary/10 rounded-xl transition-all"
               >
                 Full Insights <ArrowRight size={14} />
               </button>
             </div>
          </div>
          
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={moodData}>
                <defs>
                  <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A78BFA" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#A78BFA" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#9CA3AF', fontSize: 12, fontWeight: 600}} 
                  dy={15}
                />
                <YAxis hide domain={[0, 6]} />
                <Tooltip 
                  contentStyle={{
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 10px 30px rgba(0,0,0,0.05)', 
                    padding: '15px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#A78BFA" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#moodGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {moodEntries.length === 0 && (
            <p className="text-center text-xs text-muted-foreground mt-4 font-medium">
              Start logging your mood to see your personal journey →{' '}
              <button onClick={() => router.push('/mood')} className="text-primary font-bold underline">Log mood now</button>
            </p>
          )}
        </motion.div>

        {/* Sidebar Cards */}
        <div className="lg:col-span-4 space-y-10">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="p-8 bg-primary rounded-[2.5rem] text-white shadow-xl shadow-primary/20 relative overflow-hidden cursor-pointer hover:shadow-2xl transition-all"
            onClick={() => router.push('/insights')}
          >
            <Sparkles className="absolute top-6 right-6 text-white/20 w-12 h-12" />
            <div className="flex items-center gap-3 mb-6">
              <Target size={20} className="text-white/80" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">Insight of the Day</span>
            </div>
            <p className="text-lg font-bold leading-relaxed mb-6">
              "Your linguistic patterns suggest a significant shift toward resilience."
            </p>
            <button className="text-sm font-bold text-white/80 hover:text-white transition-colors flex items-center gap-2">
              View full insights <ArrowRight size={14} />
            </button>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="p-8 bg-card rounded-[2.5rem] border border-border shadow-sm"
          >
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-bold text-foreground">Risk Assessment</h3>
              <ShieldCheck size={20} className={riskLevel === 'HIGH' ? 'text-red-500' : riskLevel === 'MEDIUM' ? 'text-amber-500' : 'text-emerald-500'} />
            </div>
            
            <div className="space-y-6">
              <div className="w-full bg-muted h-3 rounded-full overflow-hidden">
                <div className={`h-full transition-all duration-1000 ${
                  riskLevel === 'HIGH' ? 'bg-red-500 w-[80%]' : riskLevel === 'MEDIUM' ? 'bg-amber-500 w-[50%]' : 'bg-emerald-500 w-[20%]'
                }`} />
              </div>
              <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                {riskLevel === 'HIGH' 
                  ? 'Elevated stress detected. Consider reaching out to a therapist.' 
                  : riskLevel === 'MEDIUM'
                  ? 'Moderate stress detected. Try a breathing exercise.'
                  : 'All biometric signals are within nominal safety thresholds.'}
              </p>
              {riskLevel !== 'LOW' && (
                <button
                  onClick={() => router.push('/resilience')}
                  className="w-full py-2.5 bg-primary/10 text-primary rounded-xl font-bold text-xs hover:bg-primary/20 transition-all flex items-center justify-center gap-2"
                >
                  <Zap size={14} /> Try a Resilience Tool
                </button>
              )}
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="p-8 bg-card rounded-[2.5rem] border border-border shadow-sm"
          >
            <h3 className="font-bold text-foreground mb-6">Quick Access</h3>
            <div className="space-y-3">
              {[
                { label: 'Write in Journal', path: '/journal', icon: BookOpen, color: 'text-violet-500' },
                { label: 'Run Assessment', path: '/assessments', icon: Activity, color: 'text-indigo-500' },
                { label: 'Play Wellness Game', path: '/games', icon: Zap, color: 'text-amber-500' },
              ].map((item) => (
                <button
                  key={item.path}
                  onClick={() => router.push(item.path)}
                  className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-muted transition-all text-left group"
                >
                  <div className={`p-2 rounded-xl bg-muted ${item.color}`}>
                    <item.icon size={16} />
                  </div>
                  <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{item.label}</span>
                  <ArrowRight size={14} className="ml-auto text-muted-foreground group-hover:text-primary transition-colors" />
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
