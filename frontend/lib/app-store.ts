/**
 * MindfulAI — Global App Store
 * Cross-page state: mood logs, chat sessions, assessment results, dashboard stats.
 * All pages share this store so navigation flows carry real data.
 */
'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface MoodEntry {
  id: string
  mood: string          // 'great' | 'good' | 'okay' | 'bad' | 'awful'
  score: number         // 1-5
  tags: string[]
  note: string
  timestamp: string
}

export interface ChatSession {
  id: string
  startedAt: string
  messageCount: number
  lastMessage: string
}

export interface AssessmentResult {
  type: 'phq9' | 'gad7'
  score: number
  level: 'minimal' | 'mild' | 'moderate' | 'severe'
  completedAt: string
}

export interface JournalEntry {
  id: string
  content: string
  mood_tag: string
  created_at: string
  emotion_analysis?: { emotion: string; confidence: number }
}

// ── Store Shape ───────────────────────────────────────────────────────────────

interface AppState {
  // Mood
  moodEntries: MoodEntry[]
  latestMood: MoodEntry | null
  logMood: (entry: Omit<MoodEntry, 'id' | 'timestamp'>) => void

  // Chat
  chatSessions: ChatSession[]
  activeChatSession: string | null
  startChatSession: () => string
  updateChatSession: (id: string, data: Partial<ChatSession>) => void
  getTodayChatCount: () => number

  // Assessment
  assessmentResults: AssessmentResult[]
  latestAssessment: AssessmentResult | null
  saveAssessment: (result: Omit<AssessmentResult, 'completedAt'>) => void

  // Journal
  journalEntries: JournalEntry[]
  saveJournalEntry: (entry: Omit<JournalEntry, 'id' | 'created_at'>) => void

  // Wellness score (derived)
  getWellnessScore: () => number
  getRiskLevel: () => 'LOW' | 'MEDIUM' | 'HIGH'
}

// ── Implementation ────────────────────────────────────────────────────────────

const MOOD_SCORES: Record<string, number> = {
  great: 5,
  good: 4,
  okay: 3,
  bad: 2,
  awful: 1,
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      moodEntries: [],
      latestMood: null,
      chatSessions: [],
      activeChatSession: null,
      assessmentResults: [],
      latestAssessment: null,
      journalEntries: [],

      logMood: (entry) => {
        const newEntry: MoodEntry = {
          ...entry,
          id: `mood-${Date.now()}`,
          timestamp: new Date().toISOString(),
        }
        set((s) => ({
          moodEntries: [newEntry, ...s.moodEntries].slice(0, 90), // keep 90 days
          latestMood: newEntry,
        }))
      },

      startChatSession: () => {
        const id = `chat-${Date.now()}`
        const session: ChatSession = {
          id,
          startedAt: new Date().toISOString(),
          messageCount: 0,
          lastMessage: '',
        }
        set((s) => ({
          chatSessions: [session, ...s.chatSessions].slice(0, 50),
          activeChatSession: id,
        }))
        return id
      },

      updateChatSession: (id, data) => {
        set((s) => ({
          chatSessions: s.chatSessions.map((cs) =>
            cs.id === id ? { ...cs, ...data } : cs
          ),
        }))
      },

      getTodayChatCount: () => {
        const today = new Date().toDateString()
        return get().chatSessions.filter(
          (cs) => new Date(cs.startedAt).toDateString() === today
        ).length
      },

      saveAssessment: (result) => {
        const full: AssessmentResult = {
          ...result,
          completedAt: new Date().toISOString(),
        }
        set((s) => ({
          assessmentResults: [full, ...s.assessmentResults].slice(0, 20),
          latestAssessment: full,
        }))
      },

      saveJournalEntry: (entry) => {
        const full: JournalEntry = {
          ...entry,
          id: `journal-${Date.now()}`,
          created_at: new Date().toISOString(),
        }
        set((s) => ({
          journalEntries: [full, ...s.journalEntries].slice(0, 100),
        }))
      },

      getWellnessScore: () => {
        const { moodEntries, assessmentResults } = get()
        if (moodEntries.length === 0) return 78

        // Last 7 entries average
        const recent = moodEntries.slice(0, 7)
        const avgMood = recent.reduce((a, b) => a + b.score, 0) / recent.length
        let score = Math.round((avgMood / 5) * 100)

        // Adjust by latest assessment
        if (assessmentResults.length > 0) {
          const adj: Record<string, number> = { minimal: 0, mild: -5, moderate: -15, severe: -25 }
          score += adj[assessmentResults[0].level] ?? 0
        }

        return Math.max(0, Math.min(100, score))
      },

      getRiskLevel: () => {
        const { latestAssessment, moodEntries } = get()
        if (latestAssessment?.level === 'severe') return 'HIGH'
        if (latestAssessment?.level === 'moderate') return 'MEDIUM'
        const recent = moodEntries.slice(0, 3)
        if (recent.length > 0) {
          const avg = recent.reduce((a, b) => a + b.score, 0) / recent.length
          if (avg <= 1.5) return 'HIGH'
          if (avg <= 2.5) return 'MEDIUM'
        }
        return 'LOW'
      },
    }),
    {
      name: 'mindful-app-store',
      partialize: (s) => ({
        moodEntries: s.moodEntries,
        latestMood: s.latestMood,
        chatSessions: s.chatSessions,
        assessmentResults: s.assessmentResults,
        latestAssessment: s.latestAssessment,
        journalEntries: s.journalEntries,
      }),
    }
  )
)
