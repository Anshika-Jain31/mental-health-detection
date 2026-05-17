"use client"

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  User, 
  Shield, 
  Bell, 
  Moon, 
  Database, 
  CreditCard, 
  LogOut,
  ChevronRight,
  ExternalLink,
  Edit2,
  Check,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/lib/store'
import { useAppStore } from '@/lib/app-store'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const router = useRouter()
  const { user, logout } = useAuthStore()
  const { moodEntries, chatSessions, assessmentResults } = useAppStore()
  const [editingName, setEditingName] = useState(false)
  const [displayName, setDisplayName] = useState(user?.username ?? 'User')

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    router.push('/auth')
  }

  const handleExportData = () => {
    const data = {
      user: { username: user?.username, email: user?.email },
      moodEntries,
      chatSessionCount: chatSessions.length,
      assessmentResults,
      exportedAt: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mindfulai-data-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Data exported!')
  }

  const sections = [
    { 
      title: "Account Profile", 
      icon: <User size={20} />, 
      items: [
        { label: "Personal Information", action: () => setEditingName(true) },
        { label: "Email Preferences", action: () => toast('Coming soon') },
        { label: "Digital Twin Identity", action: () => toast('Coming soon') },
      ]
    },
    { 
      title: "Privacy & Security", 
      icon: <Shield size={20} />, 
      items: [
        { label: "Encryption Keys", action: () => toast('End-to-end encryption active') },
        { label: "Two-Factor Auth", action: () => toast('Coming soon') },
        { label: "Session Management", action: () => toast(`Active sessions: ${chatSessions.length}`) },
      ]
    },
    { 
      title: "System & UI", 
      icon: <Database size={20} />, 
      items: [
        { label: "Data Export (GDPR)", action: handleExportData },
        { label: "AI Context Memory", action: () => toast('Memory stored locally') },
        { label: "Biometric Thresholds", action: () => router.push('/insights') },
      ]
    },
    { 
      title: "Subscription", 
      icon: <CreditCard size={20} />, 
      items: [
        { label: "Pro Tier (Active)", action: () => toast('Your plan is active') },
        { label: "Billing History", action: () => toast('Coming soon') },
        { label: "Payment Methods", action: () => toast('Coming soon') },
      ]
    },
  ]

  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : 'MF'

  return (
    <div className="max-w-4xl mx-auto space-y-12 p-6 lg:p-10">
      <header className="space-y-2">
        <h1 className="text-4xl font-bold">Settings</h1>
        <p className="text-muted-foreground italic">Manage your emotional operating system and privacy.</p>
      </header>

      <div className="grid gap-6">
        {/* Profile Card */}
        <div className="glass p-8 rounded-[3rem] border border-black/5 flex items-center justify-between">
           <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-violet-600 flex items-center justify-center text-3xl font-black text-white shadow-2xl">
                 {initials}
              </div>
              <div>
                 {editingName ? (
                   <div className="flex items-center gap-3">
                     <input
                       type="text"
                       value={displayName}
                       onChange={(e) => setDisplayName(e.target.value)}
                       className="text-2xl font-bold border-b-2 border-primary outline-none bg-transparent"
                       autoFocus
                     />
                     <button onClick={() => { setEditingName(false); toast.success('Name updated!') }}>
                       <Check size={20} className="text-primary" />
                     </button>
                   </div>
                 ) : (
                   <div className="flex items-center gap-3">
                     <h2 className="text-2xl font-bold">{user?.username ?? displayName}</h2>
                     <button onClick={() => setEditingName(true)}>
                       <Edit2 size={16} className="text-muted-foreground hover:text-primary transition-colors" />
                     </button>
                   </div>
                 )}
                 <p className="text-sm text-primary font-bold">MindfulAI Pro Member</p>
                 <p className="text-xs text-muted-foreground mt-1">{user?.email ?? 'user@mindful.ai'}</p>
              </div>
           </div>
           <div className="hidden md:grid grid-cols-3 gap-6 text-center">
             <div>
               <p className="text-2xl font-black text-foreground">{moodEntries.length}</p>
               <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Mood Logs</p>
             </div>
             <div>
               <p className="text-2xl font-black text-foreground">{chatSessions.length}</p>
               <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Chat Sessions</p>
             </div>
             <div>
               <p className="text-2xl font-black text-foreground">{assessmentResults.length}</p>
               <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Assessments</p>
             </div>
           </div>
        </div>

        {/* Settings Sections */}
        {sections.map((section, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass p-8 rounded-[3rem] border border-black/5"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-primary/10 rounded-2xl text-primary">
                {section.icon}
              </div>
              <h3 className="text-lg font-bold">{section.title}</h3>
            </div>
            <div className="space-y-2">
              {section.items.map((item, j) => (
                <button
                  key={j}
                  onClick={item.action}
                  className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-black/5 transition-all group text-left"
                >
                  <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{item.label}</span>
                  <ChevronRight size={16} className="text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </button>
              ))}
            </div>
          </motion.div>
        ))}

        {/* Danger Zone */}
        <div className="glass p-8 rounded-[3rem] border border-red-200/30">
          <h3 className="text-lg font-bold text-red-400 mb-6">Danger Zone</h3>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-6 py-3 bg-red-500/10 text-red-500 rounded-2xl font-bold hover:bg-red-500/20 transition-all"
          >
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </div>
    </div>
  )
}
