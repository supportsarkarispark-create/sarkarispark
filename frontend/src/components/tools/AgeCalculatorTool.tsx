"use client"

import React, { useState } from "react"
import { Calculator, Calendar, Clock, AlertCircle } from "lucide-react"

function parseLocalDate(value: string): Date | null {
  if (!value) return null
  const parts = value.split("-").map(Number)
  if (parts.length !== 3 || parts.some((n) => isNaN(n))) return null
  const [y, m, d] = parts
  const date = new Date(y, m - 1, d)
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
    return null
  }
  return date
}

function getLocalTodayString(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const d = String(now.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate()
}

function getNextBirthday(birth: Date, target: Date): Date {
  const buildCandidate = (year: number) => {
    const month = birth.getMonth()
    const maxDay = getDaysInMonth(year, month)
    return new Date(year, month, Math.min(birth.getDate(), maxDay))
  }

  let next = buildCandidate(target.getFullYear())
  if (next < target) {
    next = buildCandidate(target.getFullYear() + 1)
  }
  return next
}

export default function AgeCalculatorTool() {
  const [dob, setDob] = useState<string>("2002-05-15")
  const [targetDate, setTargetDate] = useState<string>(() => getLocalTodayString())

  const birth = parseLocalDate(dob)
  const target = parseLocalDate(targetDate)

  let errorMessage = ""
  if (!birth || !target) {
    errorMessage = "Kripya valid Date of Birth aur Age As On date select karein."
  } else if (birth > target) {
    errorMessage = "Date of Birth, Age As On date se pehle ki honi chahiye."
  }

  const calculateAge = () => {
    if (!birth || !target || birth > target) return null

    let years = target.getFullYear() - birth.getFullYear()
    let months = target.getMonth() - birth.getMonth()

    if (months < 0) {
      years -= 1
      months += 12
    }

    const buildAnchor = (yOffset: number, mOffset: number) => {
      const totalM = birth.getMonth() + mOffset
      const ay = birth.getFullYear() + yOffset + Math.floor(totalM / 12)
      const am = ((totalM % 12) + 12) % 12
      const ad = Math.min(birth.getDate(), getDaysInMonth(ay, am))
      return new Date(ay, am, ad)
    }

    let anchor = buildAnchor(years, months)
    if (anchor > target) {
      months -= 1
      if (months < 0) {
        years -= 1
        months += 12
      }
      anchor = buildAnchor(years, months)
    }

    const msPerDay = 1000 * 60 * 60 * 24
    const days = Math.round(
      (Date.UTC(target.getFullYear(), target.getMonth(), target.getDate()) -
        Date.UTC(anchor.getFullYear(), anchor.getMonth(), anchor.getDate())) /
        msPerDay
    )

    const totalDays = Math.round(
      (Date.UTC(target.getFullYear(), target.getMonth(), target.getDate()) -
        Date.UTC(birth.getFullYear(), birth.getMonth(), birth.getDate())) /
        msPerDay
    )
    const totalWeeks = Math.floor(totalDays / 7)
    const totalMonths = years * 12 + months

    const nextBday = getNextBirthday(birth, target)
    const daysToNextBday = Math.round(
      (Date.UTC(nextBday.getFullYear(), nextBday.getMonth(), nextBday.getDate()) -
        Date.UTC(target.getFullYear(), target.getMonth(), target.getDate())) /
        msPerDay
    )

    return {
      years,
      months,
      days,
      totalMonths,
      totalWeeks,
      totalDays,
      daysToNextBday,
      isBirthdayToday: daysToNextBday === 0,
    }
  }

  const result = calculateAge()

  return (
    <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xl overflow-hidden p-6 md:p-8">
      {/* Header */}
      <div className="pb-6 mb-6 border-b border-stone-100 dark:border-stone-800">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-400 text-xs font-bold mb-2">
          <Calculator className="w-3.5 h-3.5" />
          Simple Age Calculator
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight">
          Age Calculator
        </h2>
        <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
          Date of Birth daal kar kisi bhi date tak apni exact age (Saal, Mahine, Din) calculate karein.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Inputs */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-800 space-y-5">
          <div>
            <label
              htmlFor="age-dob-input"
              className="text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5 flex items-center gap-1.5"
            >
              <Calendar className="w-4 h-4 text-amber-600" />
              Date of Birth (Janam Tithi)
            </label>
            <input
              id="age-dob-input"
              name="dob"
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm font-bold text-stone-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label
              htmlFor="age-target-date-input"
              className="text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5 flex items-center gap-1.5"
            >
              <Clock className="w-4 h-4 text-amber-600" />
              Age As On (Target Date)
            </label>
            <input
              id="age-target-date-input"
              name="targetDate"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm font-bold text-stone-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-600"
            />

            <div className="flex flex-wrap gap-2 mt-2.5">
              <span className="text-[11px] font-semibold text-stone-400 self-center">Quick:</span>
              <button
                type="button"
                onClick={() => setTargetDate(getLocalTodayString())}
                className="px-2.5 py-1 rounded-md bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-[11px] font-bold text-stone-700 dark:text-stone-300 hover:border-emerald-600 transition-colors"
              >
                Today (Aaj)
              </button>
              <button
                type="button"
                onClick={() => setTargetDate("2026-01-01")}
                className="px-2.5 py-1 rounded-md bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-[11px] font-bold text-stone-700 dark:text-stone-300 hover:border-emerald-600 transition-colors"
              >
                01 Jan 2026
              </button>
              <button
                type="button"
                onClick={() => setTargetDate("2026-07-01")}
                className="px-2.5 py-1 rounded-md bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-[11px] font-bold text-stone-700 dark:text-stone-300 hover:border-emerald-600 transition-colors"
              >
                01 July 2026
              </button>
            </div>
          </div>
        </div>

        {/* Right: Results Card */}
        <div className="lg:col-span-7 space-y-4">
          {result ? (
            <>
              <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-emerald-50 via-amber-50/40 to-white dark:from-emerald-950/35 dark:via-stone-900 dark:to-stone-900 border border-emerald-200 dark:border-emerald-900/60 text-center">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 block mb-2">
                  Aapki Exact Age
                </span>
                <div className="flex flex-wrap items-baseline justify-center gap-x-4 gap-y-2 text-stone-900 dark:text-white">
                  <div className="tabular-nums">
                    <span className="text-4xl sm:text-5xl font-black">{result.years}</span>{" "}
                    <span className="text-sm sm:text-base font-bold text-stone-500">Saal</span>
                  </div>
                  <div className="tabular-nums">
                    <span className="text-4xl sm:text-5xl font-black">{result.months}</span>{" "}
                    <span className="text-sm sm:text-base font-bold text-stone-500">Mahine</span>
                  </div>
                  <div className="tabular-nums">
                    <span className="text-4xl sm:text-5xl font-black">{result.days}</span>{" "}
                    <span className="text-sm sm:text-base font-bold text-stone-500">Din</span>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-3 font-medium">
                  {result.isBirthdayToday
                    ? "Selected date par aapka birthday hai!"
                    : `Agle birthday me ${result.daysToNextBday} din bache hain.`}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-800">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Total Months
                  </p>
                  <p className="text-lg sm:text-xl font-black text-stone-900 dark:text-white mt-1 tabular-nums">
                    {result.totalMonths.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-800">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Total Weeks
                  </p>
                  <p className="text-lg sm:text-xl font-black text-stone-900 dark:text-white mt-1 tabular-nums">
                    {result.totalWeeks.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-800">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Total Days
                  </p>
                  <p className="text-lg sm:text-xl font-black text-stone-900 dark:text-white mt-1 tabular-nums">
                    {result.totalDays.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="p-10 text-center rounded-3xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-300 flex flex-col items-center gap-2">
              <AlertCircle className="w-8 h-8" />
              <p className="text-xs sm:text-sm font-bold">{errorMessage}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
