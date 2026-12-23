"use client"

import React, { useState } from "react"
import {
  Calculator,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  Award,
  Zap,
} from "lucide-react"

interface ExamLimit {
  name: string
  minAge: number
  maxAgeGeneral: number
}

const EXAM_LIMITS: ExamLimit[] = [
  { name: "UP Police Constable", minAge: 18, maxAgeGeneral: 25 },
  { name: "SSC CGL / CHSL", minAge: 18, maxAgeGeneral: 32 },
  { name: "SSC GD Constable", minAge: 18, maxAgeGeneral: 23 },
  { name: "Railway RRB NTPC", minAge: 18, maxAgeGeneral: 33 },
  { name: "Railway Group D", minAge: 18, maxAgeGeneral: 33 },
  { name: "Banking IBPS / SBI PO", minAge: 20, maxAgeGeneral: 30 },
  { name: "Banking Clerk", minAge: 20, maxAgeGeneral: 28 },
  { name: "UPSC Civil Services (IAS)", minAge: 21, maxAgeGeneral: 32 },
]

export default function AgeCalculatorTool() {
  const [dob, setDob] = useState<string>("2002-05-15")
  const [targetDate, setTargetDate] = useState<string>("2026-07-01")
  const [category, setCategory] = useState<"General" | "OBC" | "SC_ST" | "EWS">("General")

  // Quick preset target date
  const setQuickDate = (d: string) => {
    setTargetDate(d)
  }

  // Calculate age breakdown
  const calculateAge = () => {
    if (!dob || !targetDate) return null

    const birth = new Date(dob)
    const target = new Date(targetDate)

    if (isNaN(birth.getTime()) || isNaN(target.getTime())) return null
    if (birth > target) return null

    let years = target.getFullYear() - birth.getFullYear()
    let months = target.getMonth() - birth.getMonth()
    let days = target.getDate() - birth.getDate()

    if (days < 0) {
      months -= 1
      const prevMonth = new Date(target.getFullYear(), target.getMonth(), 0)
      days += prevMonth.getDate()
    }

    if (months < 0) {
      years -= 1
      months += 12
    }

    const diffTime = Math.abs(target.getTime() - birth.getTime())
    const totalDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    const totalWeeks = Math.floor(totalDays / 7)
    const totalMonths = years * 12 + months

    // Next birthday countdown from target
    const nextBday = new Date(target.getFullYear(), birth.getMonth(), birth.getDate())
    if (nextBday < target) {
      nextBday.setFullYear(target.getFullYear() + 1)
    }
    const daysToNextBday = Math.ceil((nextBday.getTime() - target.getTime()) / (1000 * 60 * 60 * 24))

    return {
      years,
      months,
      days,
      totalMonths,
      totalWeeks,
      totalDays,
      daysToNextBday,
    }
  }

  const result = calculateAge()

  // Category relaxation: OBC +3 yrs, SC/ST +5 yrs
  const getRelaxationYears = () => {
    if (category === "OBC") return 3
    if (category === "SC_ST") return 5
    return 0
  }

  return (
    <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xl overflow-hidden p-6 md:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-stone-100 dark:border-stone-800 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-400 text-xs font-bold mb-2">
            <Calculator className="w-3.5 h-3.5" />
            Accurate Cutoff Date Calculator
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight">
            Sarkari Exam Age Calculator & Eligibility Checker
          </h2>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
            Date of Birth daal kar vacancy ki cutoff date tak exact age (Saal, Mahine, Din) aur category relaxation check karein.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Inputs */}
        <div className="lg:col-span-6 space-y-6">
          <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-800 space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-600" />
                Date of Birth (Janam Tithi):
              </label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm font-bold text-stone-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-600" />
                Age As On (Vacancy Cutoff Date):
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm font-bold text-stone-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500"
              />

              {/* Quick Cutoff Date Presets */}
              <div className="flex flex-wrap gap-2 mt-2">
                <span className="text-[11px] font-semibold text-stone-400 self-center">Quick:</span>
                <button
                  type="button"
                  onClick={() => setQuickDate("2026-07-01")}
                  className="px-2.5 py-0.5 rounded-md bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-[11px] font-bold text-stone-700 dark:text-stone-300 hover:border-amber-500"
                >
                  01 July 2026
                </button>
                <button
                  type="button"
                  onClick={() => setQuickDate("2026-01-01")}
                  className="px-2.5 py-0.5 rounded-md bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-[11px] font-bold text-stone-700 dark:text-stone-300 hover:border-amber-500"
                >
                  01 Jan 2026
                </button>
                <button
                  type="button"
                  onClick={() => setQuickDate(new Date().toISOString().split("T")[0])}
                  className="px-2.5 py-0.5 rounded-md bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-[11px] font-bold text-stone-700 dark:text-stone-300 hover:border-amber-500"
                >
                  Today (Aaj)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                Category (Age Relaxation):
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: "General", label: "General" },
                  { id: "EWS", label: "EWS" },
                  { id: "OBC", label: "OBC (+3 Yrs)" },
                  { id: "SC_ST", label: "SC/ST (+5 Yrs)" },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id as any)}
                    className={`py-2 px-2 text-xs font-bold rounded-xl border text-center transition-all ${
                      category === c.id
                        ? "bg-amber-500 text-stone-950 border-amber-600 shadow-sm"
                        : "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Results Card */}
        <div className="lg:col-span-6 space-y-5">
          {result ? (
            <>
              {/* Big Age Highlight */}
              <div className="p-6 rounded-3xl bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-transparent border border-amber-300 dark:border-amber-800 text-center">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 block mb-1">
                  Cutoff Date Tak Aapki Exact Age
                </span>
                <div className="text-3xl sm:text-4xl font-black text-stone-900 dark:text-white tracking-tight mt-1">
                  {result.years} <span className="text-base font-semibold text-stone-500">Saal</span>{" "}
                  {result.months} <span className="text-base font-semibold text-stone-500">Mahine</span>{" "}
                  {result.days} <span className="text-base font-semibold text-stone-500">Din</span>
                </div>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-2">
                  Total {result.totalDays.toLocaleString()} din • Agle janamdin me {result.daysToNextBday} din bache hain
                </p>
              </div>

              {/* Sarkari Exam Eligibility Matrix */}
              <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <h4 className="text-xs font-extrabold text-stone-900 dark:text-white uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-emerald-800" />
                  Popular Exams Me Eligibility Status ({category} Category):
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {EXAM_LIMITS.map((exam, idx) => {
                    const effectiveMax = exam.maxAgeGeneral + getRelaxationYears()
                    const isEligible = result.years >= exam.minAge && result.years <= effectiveMax

                    return (
                      <div
                        key={idx}
                        className={`p-2.5 rounded-xl border flex items-center justify-between ${
                          isEligible
                            ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/50"
                            : "bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/40 opacity-70"
                        }`}
                      >
                        <div>
                          <p className="font-bold text-stone-800 dark:text-stone-200">{exam.name}</p>
                          <span className="text-[10px] text-stone-400">
                            Age: {exam.minAge} - {effectiveMax} Yrs
                          </span>
                        </div>
                        {isEligible ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Eligible
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-500">
                            <XCircle className="w-3.5 h-3.5" /> Overage
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="p-12 text-center rounded-3xl bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 text-stone-400">
              <Calculator className="w-12 h-12 mx-auto mb-2 opacity-40" />
              <p className="text-xs font-semibold">Valid Date of Birth aur Cutoff Date enter karein</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
