"use client"

import React, { useMemo } from "react"
import Link from "next/link"
import { useQuery } from "react-query"
import { latestJobsAPI, sarkariWorksAPI, govResultsAPI } from "@/lib/api"

interface NotificationItem {
  text: string
  link: string
}

interface LatestNotificationsSectionProps {
  className?: string
  containerClassName?: string
  title?: string
  subtitle?: string
  showTitle?: boolean
  maxItems?: number
}

// Format date helper for clean display
const formatNotificationDate = (dateVal?: string | Date | null): string => {
  if (!dateVal) return ""
  if (typeof dateVal === "string") {
    // If it's already a natural date string like "21 June 2026", return it
    if (/[a-zA-Z]/.test(dateVal) && !dateVal.includes("T")) {
      return dateVal
    }
  }
  try {
    const parsed = new Date(dateVal)
    if (isNaN(parsed.getTime())) return String(dateVal)
    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    })
  } catch {
    return String(dateVal)
  }
}

export default function LatestNotificationsSection({
  className = "",
  containerClassName = "",
  title = "LATEST SARKARI NOTIFICATIONS & ALERTS",
  subtitle = "(LATEST JOBS • SARKARI SERVICES • RESULTS)",
  showTitle = true,
  maxItems = 10,
}: LatestNotificationsSectionProps) {
  // Query 1: Latest Jobs (Only real data from database)
  const { data: jobsResponse, isLoading: isLoadingJobs } = useQuery(
    ["notifications-latest-jobs"],
    () => latestJobsAPI.getLatestJobs({ limit: maxItems }),
    { refetchOnWindowFocus: true, staleTime: 30 * 1000 }
  )

  // Query 2: Sarkari Works & Services (Only real data from database)
  const { data: worksResponse, isLoading: isLoadingWorks } = useQuery(
    ["notifications-sarkari-works"],
    () => sarkariWorksAPI.getSarkariWorks({ limit: maxItems }),
    { refetchOnWindowFocus: true, staleTime: 30 * 1000 }
  )

  // Query 3: Results (Only real data from database)
  const { data: resultsResponse, isLoading: isLoadingResults } = useQuery(
    ["notifications-results"],
    () => govResultsAPI.getGovResults({ limit: maxItems }),
    { refetchOnWindowFocus: true, staleTime: 30 * 1000 }
  )

  // Build column 1: Latest Jobs (No dummy data)
  const jobsList = useMemo<NotificationItem[]>(() => {
    const rawJobs = jobsResponse?.data?.jobs || jobsResponse?.data?.latestJobs || []
    return rawJobs.slice(0, maxItems).map((j: any) => {
      const datePart = j.lastDate ? ` - (Last Date: ${formatNotificationDate(j.lastDate)})` : ""
      return {
        text: `${j.title}${datePart}`,
        link: j.link || "/latest-jobs"
      }
    })
  }, [jobsResponse, maxItems])

  // Build column 2: Sarkari Services & Kam (No dummy data)
  const worksList = useMemo<NotificationItem[]>(() => {
    const rawWorks = worksResponse?.data?.works || worksResponse?.data?.sarkariWorks || []
    return rawWorks.slice(0, maxItems).map((w: any) => {
      const title = w.title || w.serviceName || "Sarkari Service"
      const datePart = w.lastDate || w.updatedAt
      const formatted = datePart ? ` - (${formatNotificationDate(datePart)})` : ""
      return {
        text: `${title}${formatted}`,
        link: w.link || "/sarkari-kam"
      }
    })
  }, [worksResponse, maxItems])

  // Build column 3: Latest Results (No dummy data)
  const resultsList = useMemo<NotificationItem[]>(() => {
    const rawResults = resultsResponse?.data?.results || resultsResponse?.data?.govResults || []
    return rawResults.slice(0, maxItems).map((r: any) => {
      const title = r.title || "Government Result"
      const datePart = r.resultDate || r.date
      const formatted = datePart ? ` - (Declared: ${formatNotificationDate(datePart)})` : ""
      return {
        text: `${title}${formatted}`,
        link: r.link || "/results"
      }
    })
  }, [resultsResponse, maxItems])

  const columns = [
    {
      title: "Latest Jobs",
      items: jobsList,
      isLoading: isLoadingJobs,
      viewAllLink: "/latest-jobs"
    },
    {
      title: "Sarkari Kam & Services",
      items: worksList,
      isLoading: isLoadingWorks,
      viewAllLink: "/sarkari-kam"
    },
    {
      title: "Latest Results",
      items: resultsList,
      isLoading: isLoadingResults,
      viewAllLink: "/results"
    }
  ]

  return (
    <section className={`w-full py-8 sm:py-12 ${className}`}>
      <div className={`container mx-auto px-4 ${containerClassName}`}>
        {/* Header Title */}
        {showTitle && (
          <div className="mb-6 flex flex-wrap items-baseline gap-2">
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase">
              {title}
            </h2>
            {subtitle && (
              <span className="text-slate-500 dark:text-slate-400 font-semibold text-xs sm:text-sm uppercase tracking-wider">
                {subtitle}
              </span>
            )}
          </div>
        )}

        {/* 3-Column Red-Bordered Notification Box */}
        <div className="overflow-hidden rounded-xl border border-rose-300 dark:border-rose-900/60 bg-white dark:bg-slate-900 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-rose-300 dark:divide-rose-900/60">
            {columns.map((col, idx) => (
              <div key={idx} className="flex flex-col h-full min-h-[380px]">
                {/* Column Header */}
                <div className="bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 text-white px-4 py-3 text-center font-extrabold text-base tracking-wide uppercase border-b border-rose-700/50 shadow-inner">
                  {col.title}
                </div>

                {/* Column Body with Bullet Points */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  {col.isLoading ? (
                    <div className="py-12 flex flex-col items-center justify-center text-slate-400 space-y-2">
                      <div className="w-5 h-5 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs font-medium">Loading notifications...</span>
                    </div>
                  ) : col.items.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs font-medium">
                      No active updates right now
                    </div>
                  ) : (
                    <ul className="space-y-2.5 sm:space-y-3 text-sm">
                      {col.items.map((item, itemIdx) => (
                        <li key={itemIdx} className="flex items-start gap-2.5 group">
                          {/* Bullet marker */}
                          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-slate-900 dark:bg-slate-200 shrink-0 group-hover:bg-blue-600 group-hover:scale-125 transition-all" />
                          <Link
                            href={item.link}
                            className="text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 font-semibold leading-snug underline decoration-transparent hover:decoration-blue-700 transition-all text-left text-xs sm:text-[13px]"
                          >
                            {item.text}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* View More Link at Bottom of Column */}
                  <div className="mt-6 pt-3 border-t border-slate-100 dark:border-slate-800 text-right">
                    <Link
                      href={col.viewAllLink}
                      className="inline-flex items-center text-xs font-bold text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 uppercase tracking-wider group"
                    >
                      View More...
                      <span className="ml-0.5 group-hover:translate-x-1 transition-transform">»</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
