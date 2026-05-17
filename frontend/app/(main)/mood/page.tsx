"use client"

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Smile, 
  Meh, 
  Frown, 
  Angry, 
  Sun,
  CloudRain,
  CheckCircle2,
  Plus,
  ArrowRight,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useAppStore } from '@/lib/app-store'
import toast from 'react-hot-toast'

const MOODS = [
  { id: 'great', label: 'Great',   icon: Smile,      score: 5, color: 'text-emerald-500' },
  { id: 'good',  label: 'Good',    icon: Sun,        score: 4, color: 'text-primary'     },
  { id: 'okay',  label: 'Okay',    icon: Meh,        score: 3, color: 'text-amber-500'   },
  { id: 'bad',   label: 'Bad',     icon: Frown,      score: 2, color: 'text-orange-500'  },
  { id: 'awful', label: 'Awful',   icon: CloudRain,  score: 1, color: 'text-red-500'     },
]

const TAGS = ['Work', 'Health', 'Social', 'Family', 'Sleep', 'Exercise', 'Hobbies', 'Food', 'Weather']

const MoodButton = ({ icon: Icon, label, isActive, onClick, color }: any) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-3 p-6 rounded-[2rem] transition-all border ${
      isActive 
        ? 'bg-primary border-primary/50 text-white shadow-xl shadow-primary/20 scale-105' 
        : 'glass border-black/5 text-muted-foreground hover:border-primary/30'
    }`}
  >
    <Icon size={32} className={isActive ? 'text-white' : color} />
    <span className={`text-xs font-black uppercase tracking-wider ${isActive ? 'text-white' : 'text-muted-foreground'}`}>
      {label}
    </span>
  </button>
)

export default function MoodTrackerPage() {
  const router = useRouter()
  const { logMood, moodEntries } = useAppStore()

  const [selectedMood, setSelectedMood] = useState('good')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }

  const handleSave = () => {
    const mood = MOODS.find((m) => m.id === selectedMood)
    if (!mood) return

    logMood({
      mood: selectedMood,
      score: mood.score,
      tags: selectedTags,
      note,
    })

    setSaved(true)
    toast.success('Mood logged successfully! 🎉')

    // Navigate to dashboard after short delay
    setTimeout(() => {
      router.push('/dashboard')
    }, 1500)
  }

  const recentEntries = moodEntries.slice(0, 3)

  return (
    <div className="p-6 lg:p-10 max-w-4xl mx-auto space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-foreground mb-2">How are you today?</h1>
          <p className="text-muted-foreground font-medium">Select the emotion that best describes your current state.</p>
        </div>
        {moodEntries.length > 0 && (
          <button
            onClick={() => router.push('/insights')}
            className="flex items-center gap-2 text-xs font-bold text-primary hover:underline"
          >
            View History <ArrowRight size={14} />
          </button>
        )}
      </div>

      <AnimatePresence>
        {saved ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center gap-6 py-20"
          >
            <CheckCircle2 size={80} className="text-emerald-500" />
            <h2 className="text-2xl font-black text-foreground">Mood Logged!</h2>
            <p className="text-muted-foreground font-medium">Redirecting to dashboard...</p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-10"
          >
            {/* Mood Selector */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {MOODS.map((mood) => (
                <MoodButton 
                  key={mood.id}
                  icon={mood.icon} 
                  label={mood.label} 
                  isActive={selectedMood === mood.id}
                  color={mood.color}
                  onClick={() => setSelectedMood(mood.id)} 
                />
              ))}
            </div>

            {/* Detailed Entry */}
            <div className="glass rounded-[2.5rem] p-8 border border-black/5 space-y-8">
              <div>
                <h3 className="text-lg font-black text-foreground mb-4">What's contributing to your mood?</h3>
                <div className="flex flex-wrap gap-3">
                  {TAGS.map((tag) => (
                    <button 
                      key={tag} 
                      onClick={() => toggleTag(tag)}
                      className={`px-5 py-2 rounded-xl font-bold text-sm transition-all border ${
                        selectedTags.includes(tag)
                          ? 'bg-primary/20 text-primary border-primary/30'
                          : 'bg-black/5 text-muted-foreground hover:bg-primary/10 hover:text-primary border-black/5 hover:border-primary/30'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                  <button className="px-3 py-2 rounded-xl bg-black/5 text-muted-foreground hover:bg-black/10 transition-all border border-black/5">
                    <Plus size={18} />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-black text-foreground mb-4">Add a private note <span className="text-muted-foreground font-medium text-base">(Optional)</span></h3>
                <textarea 
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Write down your thoughts..."
                  className="w-full h-40 p-6 bg-black/5 border border-black/5 rounded-[1.5rem] outline-none text-foreground font-medium placeholder-muted-foreground focus:border-primary/50 transition-all resize-none"
                />
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={handleSave}
                  className="flex-1 py-4 bg-primary text-white rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all flex items-center justify-center gap-3"
                >
                  Save Entry <CheckCircle2 size={20} />
                </button>
                <button
                  onClick={() => router.push('/chat')}
                  className="px-8 py-4 glass border border-black/10 text-foreground rounded-2xl font-bold hover:bg-black/5 transition-all"
                >
                  Talk to AI
                </button>
              </div>
            </div>

            {/* Recent mood entries */}
            {recentEntries.length > 0 && (
              <div>
                <h3 className="text-lg font-black text-foreground mb-4">Recent Entries</h3>
                <div className="space-y-3">
                  {recentEntries.map((entry) => {
                    const mood = MOODS.find((m) => m.id === entry.mood)
                    const Icon = mood?.icon ?? Meh
                    return (
                      <div key={entry.id} className="flex items-center gap-4 p-4 glass rounded-2xl border border-black/5">
                        <Icon size={24} className={mood?.color ?? 'text-muted-foreground'} />
                        <div className="flex-1">
                          <p className="text-sm font-bold capitalize">{entry.mood}</p>
                          <p className="text-xs text-muted-foreground">{new Date(entry.timestamp).toLocaleString()}</p>
                        </div>
                        {entry.tags.length > 0 && (
                          <div className="flex gap-1">
                            {entry.tags.slice(0, 2).map((tag) => (
                              <span key={tag} className="text-[10px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
