"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { useQuery } from "react-query"
import { Button } from "@/components/ui/Button"
import { Card, CardContent } from "@/components/ui/Card"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"
import LatestNotificationsSection from "@/components/common/LatestNotificationsSection"
import { settingsAPI, sliderAPI, feedbackAPI } from "@/lib/api"
import { useRouter } from "next/navigation"
import {
  BookOpen,
  Award,
  Users,
  CheckCircle2,
  ArrowRight,
  Star,
  ChevronLeft,
  ChevronRight,
  Flame,
  FileText,
  Clock,
  Shield,
  Zap,
  HelpCircle,
  ChevronDown,
  Search,
  Sparkles,
  Bell,
  Smartphone,
  BarChart3,
  GraduationCap,
  Play,
  Check,
  Calendar,
  Wrench,
  Minimize2,
  Calculator,
  Image as ImageIcon,
} from "lucide-react"

// Helper to get full image URL
const getImageUrl = (path: string) => {
  if (!path) return ""
  if (path.startsWith("http")) return path
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") || "http://localhost:5000"
  return `${baseUrl}${path}`
}

export default function HomePage() {
  const router = useRouter()
  const [openItems, setOpenItems] = useState<Set<string>>(new Set())
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState<string>("")

  // API Queries
  const { data: settingsData } = useQuery(["settings"], () => settingsAPI.getSettings())
  const { data: slidersData, isLoading: slidersLoading } = useQuery(["sliders"], () => sliderAPI.getSliders())
  const { data: feedbackData } = useQuery(["approved-feedback"], feedbackAPI.getApproved)
  const settings = settingsData?.data?.settings
  const sliders = slidersData?.data?.sliders || []
  const feedback = feedbackData?.data?.feedback || []

  // Live stats from Database
  const heroStats = {
    activeStudents: settings?.heroStats?.activeStudents !== undefined ? Number(settings.heroStats.activeStudents).toLocaleString() : "0",
    mockTests: settings?.heroStats?.mockTests !== undefined ? Number(settings.heroStats.mockTests).toLocaleString() : "0",
    questions: settings?.heroStats?.questions !== undefined ? Number(settings.heroStats.questions).toLocaleString() : "0"
  }

  // Rich Curated Popular Exams List
  const allPopularExams = [
    {
      id: "up-police",
      title: "UP Police Constable",
      category: "police",
      categoryName: "Police & Defence",
      badge: "🔥 Super Popular",
      mockTestCount: "25 Tests",
      attempts: "32.4k",
      questionsCount: "150 Qs",
      maxMarks: "300 M",
      timeMinutes: "120 Min",
      rating: "4.9",
      color: "from-blue-600 to-indigo-700",
      accent: "border-blue-200 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-950/20",
      link: "/exams"
    },
    {
      id: "ssc-cgl",
      title: "SSC CGL 2026 (Tier-1)",
      category: "ssc",
      categoryName: "SSC Exams",
      badge: "⚡ Free Test Available",
      mockTestCount: "40 Tests",
      attempts: "48.2k",
      questionsCount: "100 Qs",
      maxMarks: "200 M",
      timeMinutes: "60 Min",
      rating: "4.9",
      color: "from-purple-600 to-violet-800",
      accent: "border-purple-200 dark:border-purple-900/50 bg-purple-50/50 dark:bg-purple-950/20",
      link: "/exams"
    },
    {
      id: "rrb-ntpc",
      title: "Railway RRB NTPC CBT-1",
      category: "railway",
      categoryName: "Railway",
      badge: "⭐ Topper Choice",
      mockTestCount: "35 Tests",
      attempts: "29.1k",
      questionsCount: "100 Qs",
      maxMarks: "100 M",
      timeMinutes: "90 Min",
      rating: "4.8",
      color: "from-emerald-600 to-teal-800",
      accent: "border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/20",
      link: "/exams"
    },
    {
      id: "bihar-daroga",
      title: "Bihar Police SI (Daroga)",
      category: "police",
      categoryName: "Police & Defence",
      badge: "🔥 High Demand",
      mockTestCount: "20 Tests",
      attempts: "21.6k",
      questionsCount: "100 Qs",
      maxMarks: "200 M",
      timeMinutes: "120 Min",
      rating: "4.9",
      color: "from-amber-500 to-orange-600",
      accent: "border-amber-200 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20",
      link: "/exams"
    },
    {
      id: "ibps-po",
      title: "IBPS PO / Clerk Prelims",
      category: "banking",
      categoryName: "Banking",
      badge: "🎯 Speed Booster",
      mockTestCount: "30 Tests",
      attempts: "19.8k",
      questionsCount: "100 Qs",
      maxMarks: "100 M",
      timeMinutes: "60 Min",
      rating: "4.8",
      color: "from-cyan-600 to-blue-700",
      accent: "border-cyan-200 dark:border-cyan-900/50 bg-cyan-50/50 dark:bg-cyan-950/20",
      link: "/exams"
    },
    {
      id: "ssc-chsl",
      title: "SSC CHSL (10+2)",
      category: "ssc",
      categoryName: "SSC Exams",
      badge: "✨ Latest Pattern",
      mockTestCount: "28 Tests",
      attempts: "27.4k",
      questionsCount: "100 Qs",
      maxMarks: "200 M",
      timeMinutes: "60 Min",
      rating: "4.7",
      color: "from-pink-600 to-rose-700",
      accent: "border-pink-200 dark:border-pink-900/50 bg-pink-50/50 dark:bg-pink-950/20",
      link: "/exams"
    },
    {
      id: "rpf-si",
      title: "Railway RPF Constable & SI",
      category: "railway",
      categoryName: "Railway",
      badge: "🚀 Live Ranking",
      mockTestCount: "22 Tests",
      attempts: "18.3k",
      questionsCount: "120 Qs",
      maxMarks: "120 M",
      timeMinutes: "90 Min",
      rating: "4.8",
      color: "from-indigo-600 to-blue-800",
      accent: "border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/50 dark:bg-indigo-950/20",
      link: "/exams"
    },
    {
      id: "upsssc-pet",
      title: "UPSSSC PET Preliminary",
      category: "state",
      categoryName: "State Exams",
      badge: "🏆 100% Bilingual",
      mockTestCount: "18 Tests",
      attempts: "25.0k",
      questionsCount: "100 Qs",
      maxMarks: "100 M",
      timeMinutes: "120 Min",
      rating: "4.9",
      color: "from-teal-600 to-emerald-700",
      accent: "border-teal-200 dark:border-teal-900/50 bg-teal-50/50 dark:bg-teal-950/20",
      link: "/exams"
    }
  ]

  // Filter exams
  const filteredExams = allPopularExams.filter(exam => {
    const matchesCategory = selectedCategory === "all" || exam.category === selectedCategory
    const matchesSearch = exam.title.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  // Sample student reviews
  const displayReviews = feedback.length > 0 ? feedback.slice(0, 3) : [
    {
      id: "1",
      studentName: "Ankit Sharma",
      exam: "Selected as Excise Inspector (SSC CGL)",
      score: 5,
      testimonial: "Sarkari Spark ke mock tests ka level actual exam se bilkul match karta hai. Analytics feature se mujhe pata chala ki mere Maths me calculation errors ho rahe the. Iss platform ki wajah se mera dream poora hua!",
      city: "Prayagraj, UP"
    },
    {
      id: "2",
      studentName: "Pooja Verma",
      exam: "Selected in UP Police Constable",
      score: 5,
      testimonial: "Daily speed tests aur live timer se exam hall ka pressure jhelne ki aadat ho gayi. Hindi aur English dono bhashao me questions aur solutions best hain. Highly recommended!",
      city: "Lucknow, UP"
    },
    {
      id: "3",
      studentName: "Rahul Kumar Yadav",
      exam: "Selected in Railway RRB NTPC",
      score: 5,
      testimonial: "All India Rank aur percentile dekh kar confidence build hua. Sabse acchi baat ye hai ki test submit karte hi detailed solutions mil jate hain jo samjhne me bohot aasan hain.",
      city: "Patna, Bihar"
    }
  ]

  // Default FAQs
  const defaultFaqs = [
    {
      _id: "faq-1",
      question: "Kya Sarkari Spark par Free Mock Tests available hain?",
      answer: "Haan! Har ek exam category (SSC, UP Police, Railway, Banking) ke pehle 1 se 2 mock tests bilkul 100% FREE hain taaki aap platform aur question quality bina kisi payment ke test kar sakein."
    },
    {
      _id: "faq-2",
      question: "Test submit karne ke baad result kab milta hai?",
      answer: "Test submit karte hi aapko turant Instant Scorecard, All-India Rank, Section-wise Accuracy, Percentile aur sabhi sawalon ke detailed step-by-step solutions mil jaate hain."
    },
    {
      _id: "faq-3",
      question: "Kya sawal Hindi aur English dono bhashao me hain?",
      answer: "Ji bilkul! Sarkari Spark ke sabhi mock tests aur solutions 100% Bilingual (Hindi + English) hain. Aap exam dete samay bhi ek click me language badal sakte hain."
    },
    {
      _id: "faq-4",
      question: "Kya main mobile phone par bhi test de sakta hoon?",
      answer: "Haan, Sarkari Spark mobile, tablet aur laptop har device ke liye fully optimized hai. Aap bina kisi rukawat ke apne phone browser me test attempt kar sakte hain."
    }
  ]

  const displayFaqs = defaultFaqs

  const handleToggleFaq = (id: string) => {
    const updated = new Set(openItems)
    if (updated.has(id)) {
      updated.delete(id)
    } else {
      updated.add(id)
    }
    setOpenItems(updated)
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/exams?search=${encodeURIComponent(searchQuery)}`)
    } else {
      router.push("/exams")
    }
  }

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 font-sans selection:bg-indigo-500 selection:text-white pb-20 md:pb-0">
      <Navbar />

      {/* 1. Live Breaking News / Notification Ticker (Chalti Hui Line / Marquee) */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 text-white py-2 border-b border-indigo-500/20 overflow-hidden relative flex items-center shadow-xs">
        {/* Left Fixed Live Badge */}
        <div className="z-10 pl-3 pr-2 sm:pl-4 sm:pr-3 bg-gradient-to-r from-indigo-950 via-indigo-950 to-transparent flex items-center shrink-0">
          <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-black text-[10px] sm:text-xs uppercase tracking-wider shadow-md shadow-amber-500/20 shrink-0">
            <span className="flex h-2 w-2 rounded-full bg-red-600 animate-ping shrink-0" />
            <Flame className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-slate-950 shrink-0" />
            <span className="whitespace-nowrap">Live Updates</span>
          </span>
        </div>

        {/* Scrolling Marquee Container */}
        <div className="overflow-hidden whitespace-nowrap flex-1 relative flex items-center py-0.5">
          <div className="animate-marquee flex items-center text-xs sm:text-sm font-semibold text-slate-200 cursor-pointer">
            {/* Set 1 */}
            <div className="flex items-center gap-6 sm:gap-8 shrink-0 pr-6 sm:pr-8">
              <span className="inline-flex items-center gap-1.5 text-amber-300 font-bold">
                🔥 UP Police Constable 2026 Free Mock Tests Active
              </span>
              <span className="text-slate-600">•</span>
              <span className="inline-flex items-center gap-1.5 text-indigo-200">
                ⚡ SSC CGL 2026 Tier-1 Official Calendar Released
              </span>
              <span className="text-slate-600">•</span>
              <span className="inline-flex items-center gap-1.5 text-emerald-300 font-bold">
                📢 Railway RRB NTPC & Group D Exam Alerts & Mock Tests Live
              </span>
              <span className="text-slate-600">•</span>
              <span className="inline-flex items-center gap-1.5 text-sky-300">
                🎯 IBPS PO & Clerk 2026 Mock Test Series Live
              </span>
              <span className="text-slate-600">•</span>
              <span className="inline-flex items-center gap-1.5 text-pink-300 font-bold">
                ⭐ All-India Live Ranking & Bilingual Solutions
              </span>
              <span className="text-slate-600">•</span>
            </div>

            {/* Set 2 (Seamless Infinite Loop) */}
            <div className="flex items-center gap-6 sm:gap-8 shrink-0 pr-6 sm:pr-8" aria-hidden="true">
              <span className="inline-flex items-center gap-1.5 text-amber-300 font-bold">
                🔥 UP Police Constable 2026 Free Mock Tests Active
              </span>
              <span className="text-slate-600">•</span>
              <span className="inline-flex items-center gap-1.5 text-indigo-200">
                ⚡ SSC CGL 2026 Tier-1 Official Calendar Released
              </span>
              <span className="text-slate-600">•</span>
              <span className="inline-flex items-center gap-1.5 text-emerald-300 font-bold">
                📢 Railway RRB NTPC & Group D Exam Alerts & Mock Tests Live
              </span>
              <span className="text-slate-600">•</span>
              <span className="inline-flex items-center gap-1.5 text-sky-300">
                🎯 IBPS PO & Clerk 2026 Mock Test Series Live
              </span>
              <span className="text-slate-600">•</span>
              <span className="inline-flex items-center gap-1.5 text-pink-300 font-bold">
                ⭐ All-India Live Ranking & Bilingual Solutions
              </span>
              <span className="text-slate-600">•</span>
            </div>
          </div>
        </div>

        {/* Right Fixed Action Button */}
        <div className="hidden sm:flex items-center pr-4 pl-3 bg-gradient-to-l from-indigo-950 via-indigo-950 to-transparent z-10 shrink-0">
          <Link
            href="/exams"
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-sm"
          >
            Attempt Test <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* 2. Hero Section - Premium Visual Experience */}
      <section className="relative overflow-hidden pt-2 pb-6 sm:pt-5 lg:pt-8 lg:pb-8">
        {/* Ambient Gradient Glow Backgrounds */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-tr from-indigo-500/15 via-purple-500/20 to-cyan-400/15 blur-3xl -z-10 pointer-events-none" />
        <div className="absolute -top-24 -left-20 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />
        <div className="absolute top-1/3 -right-20 w-96 h-96 bg-purple-500/15 rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">

            {/* Left Content Column */}
            <div className="lg:col-span-6 xl:col-span-6 space-y-4 sm:space-y-6 lg:space-y-7 text-left">

              {/* Trust Badge - Compact & High-Positioned on Mobile */}
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-0.5 sm:py-1 rounded-full border border-indigo-200/80 dark:border-indigo-800/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-xs text-[10px] sm:text-xs font-semibold text-indigo-900 dark:text-indigo-300">
                <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
                <span className="text-xs shrink-0">🇮🇳</span>
                <span className="sm:hidden whitespace-nowrap">India&apos;s #1 Govt Exam Portal</span>
                <span className="hidden sm:inline whitespace-nowrap">India&apos;s #1 Govt Exam Mock Test Portal</span>
                <span className="hidden sm:inline-block text-slate-400 dark:text-slate-600">|</span>
                <span className="hidden sm:inline-flex items-center text-amber-500 font-bold">
                  ★ 4.9/5 Rating
                </span>
              </div>

              {/* Main Headline - Massive, Bold & Ultra-Attractive */}
              <div className="space-y-1.5 sm:space-y-3">
                <h1 className="font-black tracking-tight text-slate-900 dark:text-white space-y-1">
                  <span className="block text-2xl sm:text-4xl lg:text-5xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
                    Abki Baar,
                  </span>
                  <span className="block text-[32px] sm:text-5xl lg:text-7xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 drop-shadow-xs leading-[1.1]">
                    Sarkari Naukri
                  </span>
                  <span className="inline-flex items-center gap-2 text-3xl sm:text-5xl lg:text-7xl font-black text-slate-900 dark:text-white leading-none">
                    <span className="relative">
                      <span className="text-[40px] sm:text-5xl lg:text-7xl font-black tracking-tight drop-shadow-xs">Hamaar!</span>
                      <span className="absolute -bottom-1 sm:-bottom-1.5 left-0 right-0 h-2 sm:h-2.5 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 shadow-sm" />
                    </span>
                    <span className="inline-block animate-bounce text-3xl sm:text-5xl">🚀</span>
                  </span>
                </h1>
                <p className="text-sm sm:text-lg lg:text-xl text-slate-600 dark:text-slate-300 max-w-2xl font-normal leading-relaxed">
                  India ke top rankers aur subject experts dwara taiyar mock tests. Live All-India Ranking, timer, detailed bilingual solutions aur AI analytics ke sath shaandaar exam taiyari karein.
                </p>
              </div>

              {/* Quick Exam Search Bar - Sleek, Compact & Modern on Mobile */}
              <form onSubmit={handleSearchSubmit} className="max-w-md sm:max-w-xl">
                <div className="relative flex items-center p-1 sm:p-1.5 rounded-full bg-white dark:bg-slate-900 border border-indigo-200/90 sm:border-2 dark:border-slate-800 shadow-md shadow-indigo-100/50 dark:shadow-none focus-within:border-indigo-600 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
                  <div className="pl-3 text-indigo-500/80 shrink-0">
                    <Search className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search exam (UP Police, SSC, RRB...)"
                    className="w-full px-2.5 sm:px-3 py-1 sm:py-2 bg-transparent text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                  />
                  <Button
                    type="submit"
                    className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-full px-3.5 sm:px-5 py-1 sm:py-2 h-7 sm:h-9 font-semibold text-xs sm:text-sm shadow-sm shrink-0"
                  >
                    Search
                  </Button>
                </div>
                {/* Trending Quick Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1.5 sm:pt-2 text-xs text-slate-500 dark:text-slate-400 justify-start">
                  <span className="text-[10px] sm:text-[11px] font-bold text-amber-600 dark:text-amber-400 shrink-0">⚡ Trending:</span>
                  {["UP Police", "SSC CGL", "RRB NTPC", "IBPS PO", "CTET"].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSearchQuery(tag)}
                      className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 hover:text-indigo-600 dark:hover:text-indigo-400 border border-slate-200/60 dark:border-slate-700/60 transition-colors shrink-0 text-[10px] sm:text-[11px] font-medium"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </form>

              {/* CTA Action Buttons - Same Line on Mobile */}
              <div className="flex flex-row items-center justify-start gap-2 sm:gap-4 pt-1 w-full max-w-md sm:max-w-lg">
                <Link href="/exams" className="flex-1 sm:flex-initial sm:w-auto">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto gap-1 sm:gap-2 px-2.5 xs:px-3.5 sm:px-8 py-2.5 sm:py-5 lg:py-6 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold text-[11px] xs:text-xs sm:text-base shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all whitespace-nowrap"
                  >
                    <Play className="h-3 w-3 sm:h-4 sm:w-4 fill-white shrink-0" />
                    <span>Start Mock Test</span>
                    <ArrowRight className="hidden sm:inline-block h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  </Button>
                </Link>
                <Link href="/latest-jobs" className="flex-1 sm:flex-initial sm:w-auto">
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full sm:w-auto gap-1 sm:gap-2 px-2.5 xs:px-3.5 sm:px-6 py-2.5 sm:py-5 lg:py-6 rounded-xl border-2 border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-[11px] xs:text-xs sm:text-base whitespace-nowrap shadow-xs"
                  >
                    <BriefcaseIcon className="h-3 w-3 sm:h-4 sm:w-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span>Latest Vacancies</span>
                  </Button>
                </Link>
              </div>

              {/* Trust Micro-Bullets */}
              <div className="flex flex-wrap items-center justify-start gap-2 sm:gap-2.5 pt-2 max-w-lg">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-2xs">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  <span>Curated by Rankers</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-2xs">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  <span>Real Exam Interface</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-2xs">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  <span>Hindi & English PYQs</span>
                </div>
              </div>

            </div>

            {/* Right Column: Image Banner Slider (Connected to Admin Panel) */}
            <div className="lg:col-span-6 xl:col-span-6 relative w-full flex justify-center lg:justify-end">
              <HeroSlider sliders={sliders} isLoading={slidersLoading} />
            </div>

          </div>
        </div>
      </section>

      {/* 3. Stats Section with Glassmorphism */}
      <section className="py-5 sm:py-6 bg-white dark:bg-slate-900 border-y border-slate-200/80 dark:border-slate-800/80">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">

            <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-indigo-50/50 to-white dark:from-slate-800/50 dark:to-slate-900 border border-indigo-100 dark:border-slate-800 flex items-center gap-4 hover:-translate-y-1 transition-all">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white flex-shrink-0 shadow-lg shadow-indigo-200 dark:shadow-none">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  {heroStats.activeStudents}
                </p>
                <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                  Active Aspirants
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-purple-50/50 to-white dark:from-slate-800/50 dark:to-slate-900 border border-purple-100 dark:border-slate-800 flex items-center gap-4 hover:-translate-y-1 transition-all">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-600 flex items-center justify-center text-white flex-shrink-0 shadow-lg shadow-purple-200 dark:shadow-none">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  {heroStats.mockTests}
                </p>
                <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                  Full Mock Tests
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-cyan-50/50 to-white dark:from-slate-800/50 dark:to-slate-900 border border-cyan-100 dark:border-slate-800 flex items-center gap-4 hover:-translate-y-1 transition-all">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white flex-shrink-0 shadow-lg shadow-cyan-200 dark:shadow-none">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  {heroStats.questions}
                </p>
                <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                  Practice Questions
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. Interactive Popular Mock Tests with Category Tabs */}
      <section className="py-10 sm:py-20 bg-slate-50/60 dark:bg-slate-950/40">
        <div className="container mx-auto px-4">

          <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-bold text-xs uppercase tracking-wider mb-2.5">
              <Sparkles className="h-3.5 w-3.5" /> High-Yield Preparation
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Popular Online <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">Mock Test Series</span>
            </h2>
            <p className="text-xs sm:text-base text-slate-600 dark:text-slate-400 mt-2 max-w-xl mx-auto">
              Latest pattern, negative marking aur previous year question papers par aadharit mock tests.
            </p>

            {/* Category Filter Pills (Horizontal scrollable strip on mobile, wrapped on desktop) */}
            <div className="flex items-center overflow-x-auto no-scrollbar gap-2 mt-5 sm:mt-7 py-1 px-1 justify-start sm:justify-center sm:flex-wrap">
              {[
                { id: "all", label: "All Exams", icon: "🔥" },
                { id: "police", label: "Police & Defence", icon: "👮" },
                { id: "ssc", label: "SSC Exams", icon: "🏛️" },
                { id: "railway", label: "Railway (RRB)", icon: "🚆" },
                { id: "banking", label: "Banking", icon: "🏦" },
                { id: "state", label: "State PCS / SI", icon: "⚖️" }
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 whitespace-nowrap flex items-center gap-1.5 active:scale-95 ${
                    selectedCategory === cat.id
                      ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/25 ring-2 ring-indigo-500/30 scale-[1.02]"
                      : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-300 dark:hover:border-indigo-800 shadow-xs"
                  }`}
                >
                  <span className="text-sm">{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Mock Test Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredExams.map((exam) => (
              <div
                key={exam.id}
                className="group relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 sm:hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                {/* Mobile Left Colored Accent Line */}
                <div className={`sm:hidden absolute top-0 left-0 bottom-0 w-1.5 bg-gradient-to-b ${exam.color}`} />

                <div>
                  {/* Top Bar: Category & Badge */}
                  <div className="flex items-center justify-between gap-2 mb-3 pl-1 sm:pl-0">
                    <span className="text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 sm:px-2.5 py-0.5 rounded-md">
                      {exam.categoryName}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-900/50">
                      {exam.badge}
                    </span>
                  </div>

                  {/* Title & Icon Header */}
                  <div className="flex items-center sm:items-start gap-3 mb-3.5 pl-1 sm:pl-0">
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${exam.color} flex items-center justify-center text-white flex-shrink-0 shadow-md group-hover:scale-105 transition-transform`}>
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-snug line-clamp-1 sm:line-clamp-2">
                        {exam.title}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                        <span className="flex items-center gap-0.5 text-amber-500 font-bold">
                          <Star className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-amber-400 text-amber-400" />
                          <span>{exam.rating}</span>
                        </span>
                        <span>•</span>
                        <span className="truncate">{exam.attempts} attempts</span>
                        <span className="hidden sm:inline">•</span>
                        <span className="hidden sm:inline font-semibold text-emerald-600 dark:text-emerald-400">{exam.mockTestCount}</span>
                      </div>
                    </div>
                  </div>

                  {/* Test Metadata Specs (Horizontal compact bar on mobile & desktop) */}
                  <div className="flex items-center justify-between py-2 px-2.5 sm:px-3 rounded-xl bg-slate-50/90 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 text-center mb-2.5 sm:mb-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <div className="flex-1 flex flex-col items-center justify-center">
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                        <FileText className="h-3 w-3 text-indigo-500" />
                        <span>Questions</span>
                      </div>
                      <p className="font-extrabold text-slate-900 dark:text-white mt-0.5 text-xs sm:text-sm">{exam.questionsCount}</p>
                    </div>

                    <div className="w-[1px] h-6 bg-slate-200 dark:bg-slate-700/80" />

                    <div className="flex-1 flex flex-col items-center justify-center">
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                        <Award className="h-3 w-3 text-purple-500" />
                        <span>Marks</span>
                      </div>
                      <p className="font-extrabold text-slate-900 dark:text-white mt-0.5 text-xs sm:text-sm">{exam.maxMarks}</p>
                    </div>

                    <div className="w-[1px] h-6 bg-slate-200 dark:bg-slate-700/80" />

                    <div className="flex-1 flex flex-col items-center justify-center">
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                        <Clock className="h-3 w-3 text-emerald-500" />
                        <span>Duration</span>
                      </div>
                      <p className="font-extrabold text-slate-900 dark:text-white mt-0.5 text-xs sm:text-sm">{exam.timeMinutes}</p>
                    </div>
                  </div>
                </div>

                {/* Bottom Row / Card CTA */}
                <div className="pt-2 sm:pt-1 border-t border-slate-100 dark:border-slate-800/60 mt-1">
                  {/* Mobile Compact Action Bar (Single horizontal row) */}
                  <div className="flex sm:hidden items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
                      <span>Free Test Available</span>
                    </div>

                    <Link href={exam.link} className="flex-shrink-0">
                      <Button size="sm" className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-extrabold text-xs shadow-md shadow-indigo-600/20 flex items-center gap-1.5 active:scale-95">
                        <Play className="h-3 w-3 fill-white" />
                        Start Test
                      </Button>
                    </Link>
                  </div>

                  {/* Desktop Action Bar */}
                  <div className="hidden sm:block">
                    <Link href={exam.link} className="block">
                      <Button className="w-full py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-indigo-600/15 group-hover:shadow-indigo-500/25 transition-all flex items-center justify-center gap-2">
                        <Play className="h-3.5 w-3.5 fill-white" />
                        Start Mock Test
                      </Button>
                    </Link>
                  </div>
                </div>

              </div>
            ))}
          </div>

          {/* View All Button */}
          <div className="text-center mt-8 sm:mt-12">
            <Link href="/exams">
              <Button size="lg" variant="outline" className="rounded-xl px-7 sm:px-8 py-5 sm:py-6 font-extrabold border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 shadow-sm active:scale-95 transition-all">
                View All 650+ Mock Tests <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>

        </div>
      </section>

      {/* 5. Recruitment & Exam Notifications Board */}
      <LatestNotificationsSection className="border-t border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-b from-slate-50 to-white dark:from-slate-900/40 dark:to-slate-950" />

      {/* 5.1 Online Tools Showcase Section for Sarkari Exam Forms */}
      <section className="py-16 sm:py-20 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border-t border-b border-indigo-100/60 dark:border-indigo-950/40 relative overflow-hidden">
        {/* Decorative backdrop elements */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 font-bold text-xs uppercase tracking-wider mb-3">
                <Wrench className="h-3.5 w-3.5" /> Sarkari Utility Hub
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Online Form <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-500">Student Tools</span>
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 max-w-2xl">
                Online form bharte samay photo resize, signature compress, ya marksheet merge karne me pareshani? Sarkari Spark ke fast & 100% private tools use karein.
              </p>
            </div>

            <Link href="/tools">
              <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-600/20 font-bold group">
                All Utility Tools <ArrowRight className="h-4 w-4 ml-2 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Tool 1 */}
            <Link
              href="/tools?tab=photo-resizer"
              className="group block p-6 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 hover:border-indigo-500 dark:hover:border-indigo-500 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-110 transition-transform">
                  <ImageIcon className="h-6 w-6" />
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-900">
                  SSC / UP Police Ready
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                Photo & Sign Resizer
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                Resize photo & signature to exact 20-50KB with automatic Name & Date on photo for SSC, Railway & Police forms.
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <span>Resize Now</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            {/* Tool 2 */}
            <Link
              href="/tools?tab=pdf-compressor"
              className="group block p-6 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 hover:border-emerald-500 dark:hover:border-emerald-500 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 group-hover:scale-110 transition-transform">
                  <Minimize2 className="h-6 w-6" />
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900">
                  Target &lt;100KB / &lt;200KB
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                PDF Size Decreaser / Compressor
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                Compress heavy scanned PDFs down to upload limits without losing readability or text sharpness.
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <span>Compress PDF</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            {/* Tool 3 */}
            <Link
              href="/tools?tab=image-to-pdf"
              className="group block p-6 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 hover:border-purple-500 dark:hover:border-purple-500 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-purple-500/20 group-hover:scale-110 transition-transform">
                  <FileText className="h-6 w-6" />
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-900">
                  Multiple JPG to 1 PDF
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                JPG / Images to PDF Converter
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                Convert and merge multiple 10th, 12th marksheets, caste, and domicile certificates into a single neat PDF file.
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs font-semibold text-purple-600 dark:text-purple-400">
                <span>Convert Images</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            {/* Tool 4 */}
            <Link
              href="/tools?tab=pdf-to-word"
              className="group block p-6 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 hover:border-blue-500 dark:hover:border-blue-500 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-110 transition-transform">
                  <FileText className="h-6 w-6" />
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900">
                  Text & Docx Export
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                PDF to Word (.doc) Converter
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                Extract readable text from syllabus, notifications & sample papers to edit freely in MS Word or Google Docs.
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400">
                <span>Convert to Word</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            {/* Tool 5 */}
            <Link
              href="/tools?tab=age-calculator"
              className="group block p-6 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 hover:border-amber-500 dark:hover:border-amber-500 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 sm:col-span-2 lg:col-span-2"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-md shadow-amber-500/20 group-hover:scale-110 transition-transform">
                  <Calculator className="h-6 w-6" />
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900">
                  OBC / SC / ST Relaxation Checker
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                Sarkari Exam Age Calculator
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2">
                Check your exact age in Years, Months, and Days as per official cutoff date (e.g. 01/01/2026 or 01/07/2026) with age relaxation criteria for SSC CGL, CHSL, GD, UP Police & Railways.
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs font-semibold text-amber-600 dark:text-amber-400">
                <span>Calculate Age & Eligibility</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Why Choose Sarkari Spark - Feature Bento Grid */}
      <section className="py-14 sm:py-20 bg-white dark:bg-slate-900">
        <div className="container mx-auto px-4">

          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold text-xs uppercase tracking-wider mb-3">
              <Shield className="h-3.5 w-3.5" /> Why Aspirants Trust Us
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white">
              Taiyari Wahi, Jo Selection Dilwaye!
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
              Hamara platform har ek government exam aspirant ko ranker banane ke liye banaya gaya hai.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-50 to-white dark:from-slate-850 dark:to-slate-900 border border-slate-200/80 dark:border-slate-800 hover:shadow-xl hover:-translate-y-1 transition-all group">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center mb-4 shadow-lg shadow-blue-200 dark:shadow-none group-hover:scale-110 transition-transform">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                Exact TCS/NTA Exam Interface
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Exam hall jaisa exact timer, question palette (Answered, Not Answered, Mark for Review) aur negative marking system.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-50 to-white dark:from-slate-850 dark:to-slate-900 border border-slate-200/80 dark:border-slate-800 hover:shadow-xl hover:-translate-y-1 transition-all group">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-600 text-white flex items-center justify-center mb-4 shadow-lg shadow-purple-200 dark:shadow-none group-hover:scale-110 transition-transform">
                <BarChart3 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                In-depth AI Analytics
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Janiye aapka weak topic kaun sa hai, kis sawal me zyada samay laga aur accuracy kaise improve ki jaye.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-50 to-white dark:from-slate-850 dark:to-slate-900 border border-slate-200/80 dark:border-slate-800 hover:shadow-xl hover:-translate-y-1 transition-all group">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center mb-4 shadow-lg shadow-emerald-200 dark:shadow-none group-hover:scale-110 transition-transform">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                All-India Live Ranking
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Lakho students ke sath live compete karein aur apni real standing percentile aur rank dekhein.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-50 to-white dark:from-slate-850 dark:to-slate-900 border border-slate-200/80 dark:border-slate-800 hover:shadow-xl hover:-translate-y-1 transition-all group">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 text-white flex items-center justify-center mb-4 shadow-lg shadow-amber-200 dark:shadow-none group-hover:scale-110 transition-transform">
                <GraduationCap className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                100% Bilingual (Hindi + English)
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Hindi aur English dono bhashao me questions aur step-by-step easy solutions available hain.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-50 to-white dark:from-slate-850 dark:to-slate-900 border border-slate-200/80 dark:border-slate-800 hover:shadow-xl hover:-translate-y-1 transition-all group">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-rose-500 to-red-600 text-white flex items-center justify-center mb-4 shadow-lg shadow-rose-200 dark:shadow-none group-hover:scale-110 transition-transform">
                <Smartphone className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                Mobile & Laptop Friendly
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Kabhi bhi, kahin bhi test attempt karein. Koi app download kiye bina seedha mobile browser par smooth chalta hai.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-50 to-white dark:from-slate-850 dark:to-slate-900 border border-slate-200/80 dark:border-slate-800 hover:shadow-xl hover:-translate-y-1 transition-all group">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white flex items-center justify-center mb-4 shadow-lg shadow-cyan-200 dark:shadow-none group-hover:scale-110 transition-transform">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                Instant Scorecard & Analysis
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Test khatam hote hi marks, accuracy, correct/incorrect summary aur topper comparison chart dekhein.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 7. Success Stories & Student Reviews */}
      <section className="py-14 sm:py-20 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="container mx-auto px-4">

          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-bold text-xs uppercase tracking-wider mb-3">
              <Star className="h-3.5 w-3.5 fill-amber-500" /> Verified Aspirants
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white">
              Hamare Toppers Ki Zubani
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
              Hazaron students ne Sarkari Spark ke mock tests se apna sarkari naukri ka sapna sach kiya hai.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {displayReviews.map((rev: any, index: number) => (
              <div
                key={index}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 mb-4 text-amber-400">
                    {[...Array(rev.score || 5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 italic mb-6 leading-relaxed">
                    &ldquo;{rev.testimonial}&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white font-bold flex items-center justify-center text-sm shadow-md">
                    {rev.studentName ? rev.studentName.charAt(0) : "S"}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{rev.studentName}</h4>
                    <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{rev.exam}</p>
                    {rev.city && <p className="text-[11px] text-slate-400">{rev.city}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 8. Frequently Asked Questions (FAQ) Section */}
      <section className="py-14 sm:py-20 bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="container mx-auto px-4 max-w-4xl">

          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold text-xs uppercase tracking-wider mb-3">
              <HelpCircle className="h-3.5 w-3.5" /> FAQs
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Aksar Pooche Jane Wale Sawal
            </h2>
          </div>

          <div className="space-y-3.5">
            {displayFaqs.map((faq: any, idx: number) => {
              const isOpen = openItems.has(faq._id)
              return (
                <div
                  key={faq._id || idx}
                  className={`rounded-2xl border transition-all duration-200 overflow-hidden ${isOpen
                    ? "border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/20 shadow-md"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                >
                  <button
                    onClick={() => handleToggleFaq(faq._id)}
                    className="w-full text-left p-5 flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-slate-900 dark:text-white"
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 text-xs flex items-center justify-center font-bold">
                        {idx + 1}
                      </span>
                      {faq.question}
                    </span>
                    <ChevronDown className={`h-5 w-5 text-slate-400 transition-transform duration-200 flex-shrink-0 ${isOpen ? "rotate-180 text-indigo-600" : ""}`} />
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-0 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/80 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

        </div>
      </section>

      {/* 9. Final High-Conversion CTA Banner */}
      <section className="relative overflow-hidden py-16 sm:py-20 bg-gradient-to-r from-indigo-800 via-purple-800 to-indigo-950 text-white border-t border-indigo-500/30">
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-10" />

        <div className="container mx-auto px-4 text-center relative z-10 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold uppercase tracking-wider mb-4">
            🚀 EXAM PREPARATION PLATFORM
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-4 leading-tight">
            Apna Sarkari Job Ka Sapna Sach Karein!
          </h2>
          <p className="text-base sm:text-lg text-indigo-100 max-w-2xl mx-auto mb-8 leading-relaxed">
            Join thousands of serious aspirants preparing with Sarkari Spark. Get access to 650+ test series, previous years&apos; papers, and live All-India ranking.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register" className="w-full sm:w-auto">
              <Button
                size="lg"
                className="w-full sm:w-auto px-9 py-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-base shadow-xl shadow-amber-500/20 hover:-translate-y-0.5 transition-all"
              >
                Get Started Now
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
            <Link href="/exams" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto px-8 py-6 rounded-xl border-2 border-white/80 bg-transparent text-white hover:bg-white hover:text-slate-950 font-bold text-base transition-all"
              >
                Explore 650+ Test Series
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 mt-8 text-xs sm:text-sm text-indigo-200">
            <span>✓ Access to 650+ Mock Tests</span>
            <span>✓ All India Live Ranking & Percentile</span>
            <span>✓ Curated by Subject Matter Experts</span>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

// Briefcase icon helper
function BriefcaseIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  )
}

// Sarkari Spark Watermark Placeholder Component (Branded Loading & Empty State)
function SarkariSparkWatermark({ isAnimated = false }: { isAnimated?: boolean }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/90 select-none">
      {/* Ambient background glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.18),transparent_70%)] pointer-events-none" />
      <div className="absolute -top-20 -left-20 w-44 h-44 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-44 h-44 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Decorative dot matrix pattern */}
      <div className="absolute inset-0 opacity-[0.04] bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

      {/* Watermark Branding Core */}
      <div className={`relative z-10 flex flex-col items-center justify-center text-center px-4 transition-all duration-700 ${isAnimated ? "animate-pulse" : ""}`}>
        {/* Logo Badge */}
        <div className="relative mb-3 sm:mb-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-indigo-600/30 via-purple-600/20 to-amber-500/20 border border-white/15 backdrop-blur-md flex items-center justify-center shadow-xl shadow-indigo-950/40 ring-1 ring-white/10">
            <GraduationCap className="h-7 w-7 sm:h-9 sm:w-9 text-indigo-400 drop-shadow" />
          </div>
          <Sparkles className="absolute -top-1 -right-1 h-4 w-4 text-amber-400 drop-shadow" />
        </div>

        {/* Brand Name Typography */}
        <div className="flex items-center gap-2">
          <span className="text-xl sm:text-2xl lg:text-3xl font-black tracking-widest uppercase bg-gradient-to-r from-white via-white/80 to-white/60 bg-clip-text text-transparent drop-shadow-sm">
            SARKARI
          </span>
          <span className="text-xl sm:text-2xl lg:text-3xl font-black tracking-widest uppercase bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 bg-clip-text text-transparent drop-shadow-sm">
            SPARK
          </span>
        </div>

        {/* Subtitle / Status */}
        <p className="mt-1 text-[10px] sm:text-xs tracking-[0.25em] uppercase font-semibold text-slate-400">
          {isAnimated ? "Loading Banners..." : "Govt Exam Mock Test Portal"}
        </p>

        {isAnimated && (
          <div className="mt-3.5 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm shadow-sm">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            <span className="text-[11px] text-slate-300 font-medium">Please wait...</span>
          </div>
        )}
      </div>

      {/* Watermark footer link */}
      <div className="absolute bottom-2.5 right-3.5 text-[9px] font-mono tracking-widest text-slate-500/50 uppercase pointer-events-none">
        sarkarispark.com
      </div>
    </div>
  )
}

// Hero Slider Component (Dynamically connected to Admin Panel via /api/sliders)
function HeroSlider({ sliders, isLoading }: { sliders: any[]; isLoading?: boolean }) {
  const router = useRouter()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)

  const activeSliders = (Array.isArray(sliders) && sliders.length > 0)
    ? sliders.filter((s) => s.isActive).sort((a, b) => (a.order || 0) - (b.order || 0))
    : []

  const displaySliders = activeSliders

  useEffect(() => {
    if (isPaused || displaySliders.length <= 1) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % displaySliders.length)
    }, 4500)

    return () => clearInterval(interval)
  }, [isPaused, displaySliders.length])

  // Reset index if out of bounds
  useEffect(() => {
    if (currentIndex >= displaySliders.length) {
      setCurrentIndex(0)
    }
  }, [displaySliders.length, currentIndex])

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
  }

  const nextSlide = () => {
    if (displaySliders.length === 0) return
    goToSlide((currentIndex + 1) % displaySliders.length)
  }

  const prevSlide = () => {
    if (displaySliders.length === 0) return
    goToSlide((currentIndex - 1 + displaySliders.length) % displaySliders.length)
  }

  // Touch Swipe Handlers for Mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX)
  }
  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }
  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return
    const distance = touchStart - touchEnd
    if (distance > 45) {
      nextSlide()
    } else if (distance < -45) {
      prevSlide()
    }
    setTouchStart(null)
    setTouchEnd(null)
  }

  const handleSlideClick = (redirectUrl?: string) => {
    if (displaySliders.length === 0) {
      router.push("/exams")
      return
    }
    const slide = displaySliders[currentIndex]
    const destination = redirectUrl || slide?.redirectUrl
    if (destination) {
      router.push(destination)
    } else {
      router.push("/exams")
    }
  }

  const currentSlide = displaySliders[currentIndex] || displaySliders[0]

  return (
    <div
      className="relative w-full max-w-xl mx-auto lg:max-w-none group select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Ambient Gradient Glow Backdrop */}
      <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/25 via-purple-500/20 to-pink-500/25 rounded-[22px] sm:rounded-[26px] blur-lg -z-10 opacity-60 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Main Card Container with Subtle Gradient Ring */}
      <div className="relative p-1 sm:p-1.5 rounded-[20px] sm:rounded-[24px] bg-gradient-to-b from-white/90 via-white/50 to-white/20 dark:from-slate-700/60 dark:via-slate-800/40 dark:to-slate-900/60 shadow-xl shadow-indigo-950/10 dark:shadow-none ring-1 ring-black/5 dark:ring-white/10 backdrop-blur-md">
        
        {/* Slider Viewport with Controlled Proportional Height */}
        <div className="relative w-full h-[230px] sm:h-[280px] md:h-[330px] lg:h-[360px] xl:h-[390px] 2xl:h-[410px] rounded-[16px] sm:rounded-[20px] overflow-hidden bg-slate-950">
          
          {isLoading ? (
            <SarkariSparkWatermark isAnimated={true} />
          ) : displaySliders.length === 0 ? (
            <div className="w-full h-full cursor-pointer" onClick={() => router.push("/exams")}>
              <SarkariSparkWatermark isAnimated={false} />
            </div>
          ) : (
            <>
              {/* Autoplay Progress Line */}
              {displaySliders.length > 1 && (
                <div className="absolute top-0 left-0 right-0 h-[3px] bg-white/10 z-30 overflow-hidden pointer-events-none">
                  <div
                    key={currentIndex}
                    className={`h-full bg-gradient-to-r from-amber-400 via-indigo-400 to-purple-400 ${
                      isPaused ? "animate-none" : "animate-slider-progress"
                    }`}
                    style={{
                      animationPlayState: isPaused ? "paused" : "running",
                    }}
                  />
                </div>
              )}

              {/* Slides with Smooth Cinematic Cross-Fade */}
              {displaySliders.map((slide, index) => {
                const isActive = index === currentIndex
                const imageUrl = getImageUrl(slide?.image)
                const videoUrl = slide?.video ? getImageUrl(slide.video) : null

                return (
                  <div
                    key={slide._id || index}
                    className={`absolute inset-0 transition-all duration-700 ease-in-out cursor-pointer ${
                      isActive
                        ? "opacity-100 scale-100 pointer-events-auto z-10"
                        : "opacity-0 scale-105 pointer-events-none z-0"
                    }`}
                    onClick={() => handleSlideClick(slide?.redirectUrl)}
                  >
                    {/* Underlying Sarkari Spark Watermark while slide image loads */}
                    <div className="absolute inset-0 z-0 pointer-events-none">
                      <SarkariSparkWatermark isAnimated={false} />
                    </div>

                    {/* Media: Video or Image */}
                    {videoUrl ? (
                      <video
                        src={videoUrl}
                        autoPlay
                        muted
                        playsInline
                        loop
                        onEnded={nextSlide}
                        className="relative z-10 w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src={imageUrl}
                        alt={slide?.title || "Sarkari Spark Banner"}
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none"
                        }}
                        className="relative z-10 w-full h-full object-cover transform transition-transform duration-1000 ease-out group-hover:scale-105"
                      />
                    )}
                  </div>
                )
              })}

              {/* Top Slide Counter */}
              {displaySliders.length > 1 && (
                <div className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 flex items-center justify-end z-20 pointer-events-none">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/60 border border-white/15 backdrop-blur-md text-[10px] sm:text-xs font-semibold text-white/90 shadow-md">
                    <span className="text-amber-400 font-bold">{String(currentIndex + 1).padStart(2, "0")}</span>
                    <span className="text-white/40 font-light">/</span>
                    <span className="text-white/80">{String(displaySliders.length).padStart(2, "0")}</span>
                  </span>
                </div>
              )}

              {/* Bottom Content Area (Title/Subtitle with text shadow if present) */}
              {(currentSlide?.title || currentSlide?.subtitle) && (
                <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-5 space-y-1 sm:space-y-1.5 z-20 pointer-events-none">
                  {currentSlide?.title && (
                    <h3 className="text-white text-sm sm:text-lg lg:text-2xl font-black tracking-tight leading-snug drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] line-clamp-1 pr-16 sm:pr-0">
                      {currentSlide.title}
                    </h3>
                  )}
                  {currentSlide?.subtitle && (
                    <p className="text-white/95 text-[11px] sm:text-xs lg:text-sm font-medium line-clamp-1 sm:line-clamp-2 max-w-sm sm:max-w-xl drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                      {currentSlide.subtitle}
                    </p>
                  )}
                </div>
              )}

              {/* Left / Right Nav Controls - Desktop Floating Frosted Glass Buttons */}
              {displaySliders.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      prevSlide()
                    }}
                    className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-950/60 hover:bg-slate-900 border border-white/20 backdrop-blur-md items-center justify-center text-white opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95 transition-all shadow-xl z-30 cursor-pointer"
                    aria-label="Previous Slide"
                  >
                    <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      nextSlide()
                    }}
                    className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-950/60 hover:bg-slate-900 border border-white/20 backdrop-blur-md items-center justify-center text-white opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95 transition-all shadow-xl z-30 cursor-pointer"
                    aria-label="Next Slide"
                  >
                    <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                </>
              )}

              {/* Modern Segmented Pill Indicators */}
              {displaySliders.length > 1 && (
                <div className="absolute bottom-2.5 right-3 sm:bottom-3.5 sm:right-4 flex items-center gap-1.5 z-30 pointer-events-auto">
                  {displaySliders.map((_, index) => {
                    const isActive = index === currentIndex
                    return (
                      <button
                        type="button"
                        key={index}
                        onClick={(e) => {
                          e.stopPropagation()
                          goToSlide(index)
                        }}
                        aria-label={`Go to slide ${index + 1}`}
                        className="p-1 group focus:outline-none cursor-pointer"
                      >
                        <span
                          className={`block h-1.5 rounded-full transition-all duration-300 ease-out ${
                            isActive
                              ? "w-6 sm:w-7 bg-gradient-to-r from-amber-400 to-amber-500 shadow-sm shadow-amber-400/60 ring-1 ring-amber-300/40"
                              : "w-2 bg-white/40 group-hover:bg-white/70"
                          }`}
                        />
                      </button>
                    )
                  })}
                </div>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  )
}

