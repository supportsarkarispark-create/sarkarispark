"use client"

import React, { useMemo } from "react"
import Link from "next/link"
import { useQuery } from "react-query"
import { latestJobsAPI, sarkariWorksAPI, govResultsAPI } from "@/lib/api"
import { Briefcase, Building2, Award, ArrowRight, Bell, ExternalLink, Inbox } from "lucide-react"

interface NotificationItem {
  text: string
  link: string
  date?: string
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
      year: "numeric",
    })
  } catch {
    return String(dateVal)
  }
}

export default function LatestNotificationsSection({
  className = "",
  containerClassName = "",
  title = "Latest Sarkari Notifications",
  subtitle = "Jobs, Sarkari Services aur Declared Results — seedhe official links ke saath",
  showTitle = true,
  maxItems = 10,
}: LatestNotificationsSectionProps) {
  const { data: jobsResponse, isLoading: isLoadingJobs } = useQuery(
    ["notifications-latest-jobs"],
    () => latestJobsAPI.getLatestJobs({ limit: maxItems }),
    { refetchOnWindowFocus: true, staleTime: 30 * 1000 }
  )

  const { data: worksResponse, isLoading: isLoadingWorks } = useQuery(
    ["notifications-sarkari-works"],
    () => sarkariWorksAPI.getSarkariWorks({ limit: maxItems }),
    { refetchOnWindowFocus: true, staleTime: 30 * 1000 }
  )

  const { data: resultsResponse, isLoading: isLoadingResults } = useQuery(
    ["notifications-results"],
    () => govResultsAPI.getGovResults({ limit: maxItems }),
    { refetchOnWindowFocus: true, staleTime: 30 * 1000 }
  )

  const jobsList = useMemo<NotificationItem[]>(() => {
    const rawJobs = jobsResponse?.data?.jobs || jobsResponse?.data?.latestJobs || []
    return rawJobs.slice(0, maxItems).map((j: any) => ({
      text: j.title,
      link: j.link || "/latest-jobs",
      date: j.lastDate ? `Last Date: ${formatNotificationDate(j.lastDate)}` : undefined,
    }))
  }, [jobsResponse, maxItems])

  const worksList = useMemo<NotificationItem[]>(() => {
    const rawWorks = worksResponse?.data?.works || worksResponse?.data?.sarkariWorks || []
    return rawWorks.slice(0, maxItems).map((w: any) => {
      const datePart = w.lastDate || w.updatedAt
      return {
        text: w.title || w.serviceName || "Sarkari Service",
        link: w.link || "/sarkari-kam",
        date: datePart ? formatNotificationDate(datePart) : undefined,
      }
    })
  }, [worksResponse, maxItems])

  const resultsList = useMemo<NotificationItem[]>(() => {
    const rawResults = resultsResponse?.data?.results || resultsResponse?.data?.govResults || []
    return rawResults.slice(0, maxItems).map((r: any) => {
      const datePart = r.resultDate || r.date
      return {
        text: r.title || "Government Result",
        link: r.link || "/results",
        date: datePart ? `Declared: ${formatNotificationDate(datePart)}` : undefined,
      }
    })
  }, [resultsResponse, maxItems])

  const columns = [
    {
      title: "Latest Jobs",
      emptyTitle: "Abhi koi nayi job nahi hai",
      emptyHint: "Nayi vacancies aate hi yahan list hongi",
      items: jobsList,
      isLoading: isLoadingJobs,
      viewAllLink: "/latest-jobs",
      viewAllLabel: "View All Jobs",
      icon: Briefcase,
      headerBg: "bg-[#065F46]",
      dotColor: "bg-[#065F46] dark:bg-emerald-400",
      linkHover: "hover:text-[#065F46] dark:hover:text-emerald-400",
      badgeBg: "bg-[#ECFDF5] text-[#065F46] dark:bg-[#064E3B]/50 dark:text-emerald-300",
    },
    {
      title: "Sarkari Kam & Services",
      emptyTitle: "Abhi koi active service nahi",
      emptyHint: "Yojana aur online services yahan aayengi",
      items: worksList,
      isLoading: isLoadingWorks,
      viewAllLink: "/sarkari-kam",
      viewAllLabel: "Explore Services",
      icon: Building2,
      headerBg: "bg-[#92400E]",
      dotColor: "bg-[#B45309] dark:bg-amber-400",
      linkHover: "hover:text-[#92400E] dark:hover:text-amber-400",
      badgeBg: "bg-[#FFFBEB] text-[#92400E] dark:bg-[#78350F]/40 dark:text-amber-300",
    },
    {
      title: "Latest Results",
      emptyTitle: "Abhi koi result declared nahi",
      emptyHint: "Official results aur merit lists yahan aayengi",
      items: resultsList,
      isLoading: isLoadingResults,
      viewAllLink: "/results",
      viewAllLabel: "View All Results",
      icon: Award,
      headerBg: "bg-[#1C1917]",
      dotColor: "bg-[#44403C] dark:bg-stone-300",
      linkHover: "hover:text-[#065F46] dark:hover:text-emerald-400",
      badgeBg: "bg-[#F5F5F4] text-[#44403C] dark:bg-stone-800 dark:text-stone-300",
    },
  ]

  return (
    <section className={`w-full py-14 sm:py-20 ${className}`}>
      <div className={`container mx-auto px-4 ${containerClassName}`}>
        {showTitle && (
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#065F46] dark:text-emerald-400 mb-1.5 flex items-center gap-1.5">
                <Bell className="h-3.5 w-3.5" />
                Live Notification Board
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-[#1C1917] dark:text-white">
                {title}
              </h2>
              {subtitle && (
                <p className="text-sm text-[#57534E] dark:text-stone-400 mt-1.5">
                  {subtitle}
                </p>
              )}
            </div>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-[#141C19] border border-[#E6E1D6] dark:border-[#24322C] text-xs font-semibold text-[#57534E] dark:text-stone-300 self-start md:self-auto">
              <span className="h-2 w-2 rounded-full bg-[#059669] animate-pulse" />
              Auto-Synced with Database
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {columns.map((col, idx) => {
            const Icon = col.icon
            return (
              <div
                key={idx}
                className="flex flex-col rounded-xl border border-[#D6D0C4] dark:border-[#24322C] bg-white dark:bg-[#141C19] shadow-sm overflow-hidden"
              >
                {/* Classic Flat Editorial Header */}
                <div className={`${col.headerBg} px-5 py-3.5 flex items-center justify-between text-white`}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className="h-4 w-4 text-[#FDE68A] shrink-0" />
                    <h3 className="font-bold text-sm sm:text-[15px] tracking-tight truncate">
                      {col.title}
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-white/15 text-[11px] font-bold tabular-nums shrink-0">
                    {col.items.length}
                  </span>
                </div>

                {/* Body */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  {col.isLoading ? (
                    <div className="py-8 flex flex-col items-center justify-center text-[#78716C] space-y-2">
                      <div className="w-5 h-5 border-2 border-[#065F46] border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs font-medium">Loading updates...</span>
                    </div>
                  ) : col.items.length === 0 ? (
                    <div className="py-8 px-3 flex flex-col items-center justify-center text-center">
                      <div className="h-10 w-10 rounded-lg bg-[#F5F1E8] dark:bg-stone-800 flex items-center justify-center text-[#78716C] mb-3">
                        <Inbox className="h-5 w-5" />
                      </div>
                      <p className="text-sm font-bold text-[#292524] dark:text-stone-200">
                        {col.emptyTitle}
                      </p>
                      <p className="text-xs text-[#78716C] dark:text-stone-400 mt-1 leading-relaxed">
                        {col.emptyHint}
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-[#E6E1D6] dark:divide-[#24322C]">
                      {col.items.map((item, itemIdx) => {
                        const isExternal = item.link.startsWith("http")
                        const content = (
                          <div className="flex items-start gap-2.5 py-2.5 group">
                            <span className={`mt-1.5 h-1.5 w-1.5 rounded-full ${col.dotColor} shrink-0`} />
                            <div className="min-w-0 flex-1">
                              <p className={`text-xs sm:text-[13px] font-semibold text-[#292524] dark:text-stone-200 leading-snug line-clamp-2 transition-colors ${col.linkHover}`}>
                                {item.text}
                              </p>
                              {item.date && (
                                <span className={`inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded ${col.badgeBg}`}>
                                  {item.date}
                                </span>
                              )}
                            </div>
                            {isExternal && (
                              <ExternalLink className="h-3.5 w-3.5 mt-1 text-[#A8A29E] shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                            )}
                          </div>
                        )

                        return (
                          <li key={itemIdx}>
                            {isExternal ? (
                              <a href={item.link} target="_blank" rel="noopener noreferrer" className="block">
                                {content}
                              </a>
                            ) : (
                              <Link href={item.link} className="block">
                                {content}
                              </Link>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  )}

                  {/* Footer Action */}
                  <div className="mt-4 pt-3 border-t border-[#E6E1D6] dark:border-[#24322C] flex items-center justify-end">
                    <Link
                      href={col.viewAllLink}
                      className={`inline-flex items-center gap-1 text-xs font-bold text-[#44403C] dark:text-stone-300 transition-colors group ${col.linkHover}`}
                    >
                      {col.viewAllLabel}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
