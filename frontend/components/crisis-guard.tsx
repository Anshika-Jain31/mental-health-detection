'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, X, Phone, MessageCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useAppStore } from '@/lib/app-store'

export const CrisisGuard = ({ riskLevel: propRiskLevel }: { riskLevel?: string }) => {
  const { getRiskLevel } = useAppStore()
  const [dismissed, setDismissed] = useState(false)
  const router = useRouter()

  const level = propRiskLevel ?? getRiskLevel()

  // Only show if HIGH or MEDIUM and not dismissed
  if (level === 'LOW' || dismissed) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[999] max-w-md w-full mx-4 p-5 rounded-3xl shadow-2xl border flex items-start gap-4 ${
          level === 'HIGH'
            ? 'bg-red-50 border-red-200 text-red-800'
            : 'bg-amber-50 border-amber-200 text-amber-800'
        }`}
      >
        <div className={`p-2 rounded-xl ${level === 'HIGH' ? 'bg-red-100' : 'bg-amber-100'}`}>
          <AlertTriangle size={20} />
        </div>
        <div className="flex-1">
          <p className="font-black text-sm">
            {level === 'HIGH' ? '⚠️ Crisis Alert' : '💛 Wellness Check'}
          </p>
          <p className="text-xs font-medium mt-1 leading-relaxed opacity-80">
            {level === 'HIGH'
              ? 'Your recent activity suggests elevated distress. Please reach out.'
              : 'We noticed some stress signals. Try a resilience exercise.'}
          </p>
          <div className="flex gap-2 mt-3">
            {level === 'HIGH' && (
              <a
                href="tel:988"
                className="flex items-center gap-1.5 px-4 py-1.5 bg-red-500 text-white rounded-xl text-xs font-black hover:bg-red-600 transition-all"
              >
                <Phone size={12} /> Call 988
              </a>
            )}
            <button
              onClick={() => router.push('/resilience')}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-black transition-all ${
                level === 'HIGH'
                  ? 'bg-red-100 text-red-700 hover:bg-red-200'
                  : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
              }`}
            >
              <MessageCircle size={12} /> Get Support
            </button>
          </div>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="p-1 rounded-lg hover:bg-black/5 transition-all"
        >
          <X size={16} />
        </button>
      </motion.div>
    </AnimatePresence>
  )
}
