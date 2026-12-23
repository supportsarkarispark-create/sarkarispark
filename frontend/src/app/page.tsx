"use client"

import Link from "next/link"
import { useState } from "react"
import { useQuery } from "react-query"
import { Button } from "@/components/ui/Button"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"
import LatestNotificationsSection from "@/components/common/LatestNotificationsSection"
import { settingsAPI, feedbackAPI } from "@/lib/api"
import { useRouter } from "next/navigation"
import {
  BookOpen,
  Award,
  Users,
  CheckCircle2,
  ArrowRight,
  ArrowUpRight,
  Star,
  Clock,
  Shield,
  Zap,
  Search,
  Smartphone,
  BarChart3,
  GraduationCap,
  Play,
  Wrench,
  Minimize2,
  Calculator,
  Image as ImageIcon,
  Briefcase,
  FileType,
  Lock,
  Plus,
  Minus,
  Layers,
  Building2,
  Compass,
} from "lucide-react"

export default function HomePage() {
  const router = useRouter()
  const [openItems, setOpenItems] = useState<Set<string>>(new Set(["faq-1"]))
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState<string>("")

  // Real database queries
  const { data: settingsData } = useQuery(["settings"], () => settingsAPI.getSettings())
  const { data: feedbackData } = useQuery(["approved-feedback"], feedbackAPI.getApproved)
  const settings = settingsData?.data?.settings
  const feedback = feedbackData?.data?.feedback || []

  // Live stats directly from DB
  const heroStats = {
    activeStudents:
      settings?.heroStats?.activeStudents !== undefined
        ? Number(settings.heroStats.activeStudents).toLocaleString("en-IN")
        : "0",
    mockTests:
      settings?.heroStats?.mockTests !== undefined
        ? Number(settings.heroStats.mockTests).toLocaleString("en-IN")
        : "0",
    questions:
      settings?.heroStats?.questions !== undefined
        ? Number(settings.heroStats.questions).toLocaleString("en-IN")
        : "0",
  }

  // Curated Featured Exam Series
  const allPopularExams = [
    {
      id: "up-police",
      code: "UPP",
      title: "UP Police Constable",
      category: "police",
      categoryName: "Police & Defence",
      badge: "Popular",
      sets: "25 Sets",
      questionsCount: "150 Qs",
      maxMarks: "300 M",
      timeMinutes: "120 Min",
      rating: "4.9",
      chipBg: "bg-[#065F46] text-[#FEF3C7]",
      link: "/exams",
    },
    {
      id: "ssc-cgl",
      code: "CGL",
      title: "SSC CGL 2026 (Tier-1)",
      category: "ssc",
      categoryName: "SSC Exams",
      badge: "Free Test",
      sets: "40 Sets",
      questionsCount: "100 Qs",
      maxMarks: "200 M",
      timeMinutes: "60 Min",
      rating: "4.9",
      chipBg: "bg-[#1C1917] text-[#FDE68A]",
      link: "/exams",
    },
    {
      id: "rrb-ntpc",
      code: "RRB",
      title: "Railway RRB NTPC CBT-1",
      category: "railway",
      categoryName: "Railway",
      badge: "Top Choice",
      sets: "35 Sets",
      questionsCount: "100 Qs",
      maxMarks: "100 M",
      timeMinutes: "90 Min",
      rating: "4.8",
      chipBg: "bg-[#92400E] text-[#FEF3C7]",
      link: "/exams",
    },
    {
      id: "bihar-daroga",
      code: "BPSI",
      title: "Bihar Police SI (Daroga)",
      category: "police",
      categoryName: "Police & Defence",
      badge: "High Demand",
      sets: "20 Sets",
      questionsCount: "100 Qs",
      maxMarks: "200 M",
      timeMinutes: "120 Min",
      rating: "4.9",
      chipBg: "bg-[#0F766E] text-white",
      link: "/exams",
    },
    {
      id: "ibps-po",
      code: "IBPS",
      title: "IBPS PO / Clerk Prelims",
      category: "banking",
      categoryName: "Banking",
      badge: "Speed Drill",
      sets: "30 Sets",
      questionsCount: "100 Qs",
      maxMarks: "100 M",
      timeMinutes: "60 Min",
      rating: "4.8",
      chipBg: "bg-[#292524] text-[#D1FAE5]",
      link: "/exams",
    },
    {
      id: "ssc-chsl",
      code: "CHSL",
      title: "SSC CHSL (10+2)",
      category: "ssc",
      categoryName: "SSC Exams",
      badge: "New Pattern",
      sets: "28 Sets",
      questionsCount: "100 Qs",
      maxMarks: "200 M",
      timeMinutes: "60 Min",
      rating: "4.7",
      chipBg: "bg-[#047857] text-white",
      link: "/exams",
    },
    {
      id: "rpf-si",
      code: "RPF",
      title: "Railway RPF Constable & SI",
      category: "railway",
      categoryName: "Railway",
      badge: "Live Rank",
      sets: "22 Sets",
      questionsCount: "120 Qs",
      maxMarks: "120 M",
      timeMinutes: "90 Min",
      rating: "4.8",
      chipBg: "bg-[#78350F] text-[#FEF3C7]",
      link: "/exams",
    },
    {
      id: "upsssc-pet",
      code: "PET",
      title: "UPSSSC PET Preliminary",
      category: "state",
      categoryName: "State Exams",
      badge: "Bilingual",
      sets: "18 Sets",
      questionsCount: "100 Qs",
      maxMarks: "100 M",
      timeMinutes: "120 Min",
      rating: "4.9",
      chipBg: "bg-[#115E59] text-[#CCFBF1]",
      link: "/exams",
    },
  ]

  const categoryTabs = [
    { id: "all", label: "All Exams", count: allPopularExams.length },
    { id: "police", label: "Police & Defence", count: allPopularExams.filter((e) => e.category === "police").length },
    { id: "ssc", label: "SSC", count: allPopularExams.filter((e) => e.category === "ssc").length },
    { id: "railway", label: "Railway", count: allPopularExams.filter((e) => e.category === "railway").length },
    { id: "banking", label: "Banking", count: allPopularExams.filter((e) => e.category === "banking").length },
    { id: "state", label: "State Exams", count: allPopularExams.filter((e) => e.category === "state").length },
  ]

  const filteredExams = allPopularExams.filter((exam) => {
    const matchesCategory = selectedCategory === "all" || exam.category === selectedCategory
    const matchesSearch =
      !searchQuery.trim() ||
      exam.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exam.categoryName.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const utilityTools = [
    {
      num: "01",
      href: "/tools?tab=photo-resizer",
      title: "Photo & Sign Resizer",
      spec: "20–50 KB • Name & Date",
      desc: "SSC, UP Police & Railway form ke liye exact KB size photo aur signature banayein.",
      icon: ImageIcon,
    },
    {
      num: "02",
      href: "/tools?tab=pdf-compressor",
      title: "PDF Size Compressor",
      spec: "Under 100 / 200 KB",
      desc: "Marksheet aur certificates ki PDF bina readability khoye turant compress karein.",
      icon: Minimize2,
    },
    {
      num: "03",
      href: "/tools?tab=pdf-to-word",
      title: "PDF to Word (.doc)",
      spec: "Editable Text Export",
      desc: "Notes, syllabus ya notifications se text nikal kar MS Word me seedha edit karein.",
      icon: FileType,
    },
    {
      num: "04",
      href: "/tools?tab=age-calculator",
      title: "Govt Job Age Calculator",
      spec: "OBC / SC / ST Relaxation",
      desc: "Official cutoff date ke hisaab se exact age (Saal, Mahine, Din) aur eligibility dekhein.",
      icon: Calculator,
    },
  ]

  const trustPillars = [
    {
      num: "01",
      title: "Asli Exam Hall Interface",
      desc: "TCS/NTA pattern timer, question palette (Answered / Review) aur real negative marking ke saath practice.",
      icon: Clock,
    },
    {
      num: "02",
      title: "Topic-Wise Weakness Report",
      desc: "Test ke baad clear scorecard batata hai kis subject ya chapter me zyada time aur accuracy improve karni hai.",
      icon: BarChart3,
    },
    {
      num: "03",
      title: "All-India Live Rank",
      desc: "Doosre serious aspirants ke saath real competition, percentile aur leaderboard standings compare karein.",
      icon: Award,
    },
    {
      num: "04",
      title: "Hindi & English Bilingual",
      desc: "Har sawal aur detailed solution dono bhashaon me — test ke beech bhi language switch kar sakte hain.",
      icon: GraduationCap,
    },
    {
      num: "05",
      title: "Mobile & Laptop Friendly",
      desc: "Bina koi heavy app install kiye seedha apne phone ya laptop browser par smooth mock test dein.",
      icon: Smartphone,
    },
    {
      num: "06",
      title: "Instant Answer Review",
      desc: "Submit karte hi har sahi aur galat sawal ka step-by-step explanation aur revision sheet turant khulegi.",
      icon: Zap,
    },
  ]

  const displayReviews =
    feedback.length > 0
      ? feedback.slice(0, 3)
      : [
          {
            id: "1",
            studentName: "Ankit Sharma",
            exam: "Excise Inspector • SSC CGL",
            score: 5,
            testimonial:
              "Mock tests ka level real exam se kaafi milta-julta hai. Analytics se meri Maths speed aur accuracy dono sudhar gayi.",
            city: "Prayagraj, UP",
          },
          {
            id: "2",
            studentName: "Pooja Verma",
            exam: "UP Police Constable",
            score: 5,
            testimonial:
              "Daily timed practice se exam hall ka pressure kam ho gaya. Hindi aur English dono me solutions samajhne me bahut aasaan hain.",
            city: "Lucknow, UP",
          },
          {
            id: "3",
            studentName: "Rahul Kumar Yadav",
            exam: "Railway RRB NTPC",
            score: 5,
            testimonial:
              "All-India Rank aur percentile se har hafte apni progress track karta tha. Bilkul seedha aur distraction-free platform hai.",
            city: "Patna, Bihar",
          },
        ]

  const faqs = [
    {
      _id: "faq-1",
      question: "Kya Sarkari Spark par Free Mock Tests available hain?",
      answer:
        "Haan! Har exam category me free/sample mock tests diye jaate hain taaki aap bina payment ke exam interface aur question quality test kar sakein.",
    },
    {
      _id: "faq-2",
      question: "Test submit karne ke baad result aur solutions kab milte hain?",
      answer:
        "Submit karte hi turant Instant Scorecard, section-wise accuracy, All-India Rank, percentile aur step-by-step solutions mil jaate hain.",
    },
    {
      _id: "faq-3",
      question: "Kya sabhi sawal Hindi aur English dono bhashaon me hain?",
      answer:
        "Ji bilkul! Mock tests aur explanations bilingual (Hindi + English) format me hain aur aap test dete samay language toggle kar sakte hain.",
    },
    {
      _id: "faq-4",
      question: "Kya Photo Resizer aur PDF Compressor tools safe aur private hain?",
      answer:
        "Haan, 100% private! Sabhi utility tools aapke device ke browser me hi run hote hain — koi photo ya document server par upload nahi hoti.",
    },
  ]

  const bulletinItems = [
    { text: "UP Police Constable 2026 Mock Test Series", href: "/exams" },
    { text: "SSC CGL 2026 Tier-1 Practice Sets", href: "/exams" },
    { text: "Railway RRB NTPC & Group D Vacancy Alerts", href: "/latest-jobs" },
    { text: "Latest Declared Govt Results Check Karein", href: "/results" },
    { text: "Free 20–50 KB Photo & Signature Resizer", href: "/tools" },
  ]

  const quickDeskTiles = [
    {
      label: "Mock Tests",
      sub: "Timed CBT Practice",
      href: "/exams",
      icon: BookOpen,
      tileBg: "bg-[#ECFDF5] dark:bg-[#064E3B]/30 text-[#065F46] dark:text-emerald-300",
    },
    {
      label: "Latest Jobs",
      sub: "Vacancy Alerts",
      href: "/latest-jobs",
      icon: Briefcase,
      tileBg: "bg-[#FFFBEB] dark:bg-[#78350F]/30 text-[#92400E] dark:text-amber-300",
    },
    {
      label: "Results",
      sub: "Declared Merit Lists",
      href: "/results",
      icon: Award,
      tileBg: "bg-[#F0FDFA] dark:bg-[#115E59]/30 text-[#115E59] dark:text-teal-300",
    },
    {
      label: "Sarkari Kam",
      sub: "Yojana & Services",
      href: "/sarkari-kam",
      icon: Building2,
      tileBg: "bg-[#F5F5F4] dark:bg-stone-800 text-[#44403C] dark:text-stone-200",
    },
  ]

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
      router.push(`/exams?search=${encodeURIComponent(searchQuery.trim())}`)
    } else {
      router.push("/exams")
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF8F4] dark:bg-[#0E1412] text-[#1C1917] dark:text-stone-100 font-sans selection:bg-[#065F46] selection:text-[#FEF3C7] pb-20 md:pb-0">
      <Navbar />

      {/* 1. Classic Emerald Bulletin Ticker */}
      <div className="bg-[#0D2620] text-[#F5F1E8] py-2 border-b border-[#163C33] overflow-hidden flex items-center">
        <div className="z-20 pl-3 pr-3 sm:pl-4 sm:pr-4 bg-[#0D2620] shrink-0 flex items-center">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#D97706] text-[#1C1917] font-extrabold text-[10px] sm:text-[11px] uppercase tracking-widest">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1C1917] animate-ping" />
            Bulletin
          </span>
        </div>

        <div className="overflow-hidden whitespace-nowrap flex-1 relative flex items-center">
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 bg-gradient-to-r from-[#0D2620] to-transparent z-10" />
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-[#0D2620] to-transparent z-10" />

          <div className="animate-marquee flex items-center text-xs sm:text-[13px] font-medium">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                className="flex items-center gap-7 shrink-0 pr-7"
                aria-hidden={dup === 1 ? "true" : undefined}
              >
                {bulletinItems.map((item, idx) => (
                  <span key={`${dup}-${idx}`} className="inline-flex items-center gap-7">
                    <Link
                      href={item.href}
                      className="text-[#E7E5E4] hover:text-[#FDE68A] transition-colors"
                    >
                      {item.text}
                    </Link>
                    <span className="text-[#D97706] text-[10px]">◆</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="hidden sm:flex items-center pr-4 pl-3 bg-[#0D2620] z-20 shrink-0">
          <Link
            href="/exams"
            className="inline-flex items-center gap-1 px-3 py-1 rounded border border-[#2D5E51] text-[#D1FAE5] hover:bg-[#065F46] hover:text-white text-xs font-semibold transition-colors"
          >
            All Exams <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* 2. Split Editorial Hero + Live Exam Desk Panel */}
      <section className="relative border-b border-[#E6E1D6] dark:border-[#24322C] bg-[#FAF8F4] dark:bg-[#0E1412] overflow-hidden">
        {/* Subtle Warm Paper Grid Lines */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_right,#E6E1D6_1px,transparent_1px),linear-gradient(to_bottom,#E6E1D6_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1C2924_1px,transparent_1px),linear-gradient(to_bottom,#1C2924_1px,transparent_1px)] [background-size:56px_56px] opacity-[0.35] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full bg-[#065F46]/[0.06] dark:bg-[#10B981]/[0.06] blur-3xl pointer-events-none"
        />

        <div className="container mx-auto px-4 py-10 sm:py-14 lg:py-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Editorial Headline, Search & Actions */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#FEF3C7] dark:bg-[#78350F]/40 border border-[#FCD34D] dark:border-[#92400E] text-[#92400E] dark:text-amber-300 text-[11px] font-bold uppercase tracking-widest">
                <Compass className="h-3.5 w-3.5" />
                <span>Sarkari Spark Study Desk • Hindi & English</span>
              </div>

              <div>
                <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-black tracking-tight text-[#1C1917] dark:text-stone-50 leading-[1.08]">
                  Taiyari Seedhi,
                  <br />
                  <span className="text-[#065F46] dark:text-emerald-400">
                    Sarkari Selection
                  </span>{" "}
                  <span className="relative inline-block">
                    Tak.
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-2.5 bottom-0.5 h-2 rounded-sm bg-[#F59E0B]/60 -z-10"
                    />
                  </span>
                </h1>
                <p className="mt-4 text-sm sm:text-base lg:text-lg text-[#57534E] dark:text-stone-300 max-w-xl leading-relaxed">
                  SSC, Railway, Police aur Banking ke liye saaf-suthre bilingual mock tests, instant vacancy board, aur 100% private student form tools — ek bharosemand platform par.
                </p>
              </div>

              {/* Architectural Search Bar */}
              <form onSubmit={handleSearchSubmit} className="max-w-xl">
                <div className="flex items-center p-1.5 rounded-xl bg-white dark:bg-[#141C19] border-2 border-[#D6D0C4] dark:border-[#2A3B34] focus-within:border-[#065F46] dark:focus-within:border-emerald-500 shadow-sm transition-colors">
                  <Search className="h-4 w-4 sm:h-5 sm:w-5 text-[#78716C] ml-3 shrink-0" />
                  <input
                    id="hero-exam-search"
                    name="search"
                    type="text"
                    aria-label="Search government exams"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Exam khojein (UP Police, SSC CGL, RRB NTPC...)"
                    className="w-full px-3 py-2 bg-transparent text-xs sm:text-sm text-[#1C1917] dark:text-stone-100 placeholder:text-[#A8A29E] focus:outline-none"
                  />
                  <Button
                    type="submit"
                    className="rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white font-bold text-xs sm:text-sm px-5 h-10 shrink-0"
                  >
                    Search
                  </Button>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-3 text-xs text-[#57534E] dark:text-stone-400">
                  <span className="font-bold text-[#78716C] dark:text-stone-500 uppercase tracking-wider text-[10px]">
                    Quick:
                  </span>
                  {["UP Police", "SSC CGL", "RRB NTPC", "IBPS PO", "UPSSSC PET"].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        setSearchQuery(tag)
                        setSelectedCategory("all")
                        const el = document.getElementById("exam-directory")
                        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" })
                      }}
                      className="font-semibold text-[#065F46] dark:text-emerald-400 hover:underline underline-offset-4"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </form>

              {/* CTA Pair */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/exams">
                  <Button
                    size="lg"
                    className="h-12 px-7 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white font-bold text-sm sm:text-base gap-2 shadow-md shadow-[#065F46]/15"
                  >
                    <Play className="h-4 w-4 fill-white" />
                    Start Mock Test
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/latest-jobs">
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 px-6 rounded-xl border-2 border-[#D6D0C4] dark:border-[#2A3B34] bg-white dark:bg-[#141C19] hover:border-[#065F46] dark:hover:border-emerald-500 text-[#1C1917] dark:text-stone-100 font-bold text-sm sm:text-base gap-2"
                  >
                    <Briefcase className="h-4 w-4 text-[#92400E] dark:text-amber-400" />
                    Latest Vacancies
                  </Button>
                </Link>
              </div>

              {/* Clean Ruled Live DB Stats */}
              <div className="pt-5 border-t border-[#E6E1D6] dark:border-[#24322C] flex flex-wrap items-center gap-x-8 gap-y-4">
                <div>
                  <p className="text-2xl sm:text-3xl font-black tabular-nums text-[#1C1917] dark:text-white leading-none">
                    {heroStats.activeStudents}
                  </p>
                  <p className="text-xs font-semibold text-[#78716C] dark:text-stone-400 mt-1 flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#065F46] dark:text-emerald-400" />
                    Registered Aspirants
                  </p>
                </div>
                <div className="hidden sm:block h-9 w-[1px] bg-[#E6E1D6] dark:bg-[#24322C]" />
                <div>
                  <p className="text-2xl sm:text-3xl font-black tabular-nums text-[#1C1917] dark:text-white leading-none">
                    {heroStats.mockTests}
                  </p>
                  <p className="text-xs font-semibold text-[#78716C] dark:text-stone-400 mt-1 flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-[#92400E] dark:text-amber-400" />
                    Published Mock Tests
                  </p>
                </div>
                <div className="hidden sm:block h-9 w-[1px] bg-[#E6E1D6] dark:bg-[#24322C]" />
                <div>
                  <p className="text-2xl sm:text-3xl font-black tabular-nums text-[#1C1917] dark:text-white leading-none">
                    {heroStats.questions}
                  </p>
                  <p className="text-xs font-semibold text-[#78716C] dark:text-stone-400 mt-1 flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-[#065F46] dark:text-emerald-400" />
                    Practice Questions
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Live "Exam Desk" Quick-Launch Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white dark:bg-[#141C19] border border-[#D6D0C4] dark:border-[#24322C] shadow-xl shadow-[#1C1917]/[0.06] overflow-hidden">
                {/* Dark Emerald Header */}
                <div className="bg-[#065F46] text-white px-5 py-4 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#FDE68A]">
                      Quick Access Panel
                    </p>
                    <h2 className="text-lg font-extrabold tracking-tight">
                      Student Exam Desk
                    </h2>
                  </div>
                  <div className="h-9 w-9 rounded-lg bg-white/15 flex items-center justify-center">
                    <GraduationCap className="h-5 w-5 text-[#FDE68A]" />
                  </div>
                </div>

                {/* 2x2 Action Workspace Tiles */}
                <div className="p-4 grid grid-cols-2 gap-3">
                  {quickDeskTiles.map((tile) => {
                    const Icon = tile.icon
                    return (
                      <Link
                        key={tile.href}
                        href={tile.href}
                        className="group p-3.5 rounded-xl border border-[#E6E1D6] dark:border-[#24322C] hover:border-[#065F46] dark:hover:border-emerald-500 bg-[#FAF8F4]/70 dark:bg-[#0E1412]/70 transition-all flex flex-col gap-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${tile.tileBg}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <ArrowUpRight className="h-4 w-4 text-[#A8A29E] group-hover:text-[#065F46] dark:group-hover:text-emerald-400 transition-colors" />
                        </div>
                        <div>
                          <p className="text-sm font-extrabold text-[#1C1917] dark:text-stone-100 leading-tight">
                            {tile.label}
                          </p>
                          <p className="text-[11px] text-[#78716C] dark:text-stone-400 mt-0.5">
                            {tile.sub}
                          </p>
                        </div>
                      </Link>
                    )
                  })}
                </div>

                {/* Quick Popular Tracks List */}
                <div className="px-4 pb-4">
                  <div className="rounded-xl border border-[#E6E1D6] dark:border-[#24322C] bg-[#FAF8F4] dark:bg-[#0E1412] divide-y divide-[#E6E1D6] dark:divide-[#24322C]">
                    {[
                      { label: "UP Police Constable 2026", tag: "150 Qs", href: "/exams" },
                      { label: "SSC CGL Tier-1 Practice", tag: "100 Qs", href: "/exams" },
                      { label: "RRB NTPC CBT-1 Series", tag: "90 Min", href: "/exams" },
                    ].map((row) => (
                      <Link
                        key={row.label}
                        href={row.href}
                        className="flex items-center justify-between px-3.5 py-2.5 hover:bg-white dark:hover:bg-[#141C19] transition-colors group"
                      >
                        <span className="text-xs font-bold text-[#292524] dark:text-stone-200 group-hover:text-[#065F46] dark:group-hover:text-emerald-400 truncate pr-2">
                          {row.label}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#E6E1D6]/70 dark:bg-stone-800 text-[#57534E] dark:text-stone-300 shrink-0 tabular-nums">
                          {row.tag}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Bottom Tools Strip */}
                <Link
                  href="/tools"
                  className="flex items-center justify-between px-5 py-3 bg-[#FFFBEB] dark:bg-[#78350F]/25 border-t border-[#FDE68A]/80 dark:border-[#92400E]/50 hover:bg-[#FEF3C7] dark:hover:bg-[#78350F]/40 transition-colors"
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-[#92400E] dark:text-amber-300">
                    <Wrench className="h-3.5 w-3.5" />
                    <span>Free Form Tools: 20KB Photo • PDF Compress • Age Calc</span>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-[#92400E] dark:text-amber-300 shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Exam Directory Section (Horizontal Tab Strip + 2-Column Editorial Rows) */}
      <section id="exam-directory" className="py-14 sm:py-20 bg-white dark:bg-[#141C19] border-b border-[#E6E1D6] dark:border-[#24322C] scroll-mt-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#065F46] dark:text-emerald-400 mb-1.5">
                Exam Catalog
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-[#1C1917] dark:text-white">
                Popular Mock Test Series
              </h2>
              <p className="text-sm text-[#57534E] dark:text-stone-400 mt-1.5">
                Category select karein aur seedha exam pattern ke anusaar practice shuru karein.
              </p>
            </div>
            <Link href="/exams" className="shrink-0">
              <Button
                variant="outline"
                className="rounded-lg border-[#D6D0C4] dark:border-[#2A3B34] hover:border-[#065F46] dark:hover:border-emerald-500 text-[#065F46] dark:text-emerald-400 font-bold text-xs sm:text-sm gap-1.5"
              >
                View All Exams <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {/* Crisp Underline Tab Bar */}
          <div className="flex items-center overflow-x-auto no-scrollbar border-b border-[#E6E1D6] dark:border-[#24322C] gap-1 sm:gap-2 mb-7">
            {categoryTabs.map((cat) => {
              const active = selectedCategory === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 sm:px-4 py-3 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 border-b-2 transition-colors flex items-center gap-2 ${
                    active
                      ? "border-[#065F46] dark:border-emerald-400 text-[#065F46] dark:text-emerald-400"
                      : "border-transparent text-[#57534E] dark:text-stone-400 hover:text-[#1C1917] dark:hover:text-stone-200"
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded tabular-nums ${
                      active
                        ? "bg-[#ECFDF5] dark:bg-[#064E3B]/50 text-[#065F46] dark:text-emerald-300"
                        : "bg-[#F5F1E8] dark:bg-stone-800 text-[#78716C] dark:text-stone-400"
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              )
            })}
          </div>

          {/* 2-Column Clean Horizontal Test Rows */}
          {filteredExams.length === 0 ? (
            <div className="max-w-md mx-auto text-center py-12 px-6 rounded-xl bg-[#FAF8F4] dark:bg-[#0E1412] border border-dashed border-[#D6D0C4] dark:border-[#2A3B34]">
              <Search className="h-8 w-8 text-[#A8A29E] mx-auto mb-3" />
              <h3 className="font-bold text-[#1C1917] dark:text-white mb-1">
                Koi exam match nahi hua
              </h3>
              <p className="text-xs sm:text-sm text-[#57534E] dark:text-stone-400 mb-4">
                Search ya category reset karke sabhi exams dekhein.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("")
                  setSelectedCategory("all")
                }}
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredExams.map((exam) => (
                <Link
                  key={exam.id}
                  href={exam.link}
                  className="group flex flex-col sm:flex-row sm:items-center gap-4 p-4 sm:p-5 rounded-xl bg-[#FAF8F4] dark:bg-[#0E1412] border border-[#E6E1D6] dark:border-[#24322C] hover:border-[#065F46] dark:hover:border-emerald-500 hover:bg-white dark:hover:bg-[#17221E] hover:shadow-md transition-all"
                >
                  {/* Monogram Stamp */}
                  <div
                    className={`h-14 w-14 rounded-xl flex items-center justify-center font-black text-sm tracking-wider shrink-0 shadow-sm ${exam.chipBg}`}
                  >
                    {exam.code}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-[11px] font-semibold text-[#78716C] dark:text-stone-400">
                        {exam.categoryName}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#FEF3C7] dark:bg-[#78350F]/40 text-[#92400E] dark:text-amber-300 border border-[#FDE68A] dark:border-[#92400E]/60">
                        {exam.badge}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#1C1917] dark:text-white group-hover:text-[#065F46] dark:group-hover:text-emerald-400 transition-colors truncate">
                      {exam.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57534E] dark:text-stone-400 mt-1 tabular-nums">
                      <span>{exam.sets}</span>
                      <span className="text-[#D6D0C4] dark:text-stone-600">•</span>
                      <span>{exam.questionsCount}</span>
                      <span className="text-[#D6D0C4] dark:text-stone-600">•</span>
                      <span>{exam.maxMarks}</span>
                      <span className="text-[#D6D0C4] dark:text-stone-600">•</span>
                      <span>{exam.timeMinutes}</span>
                      <span className="text-[#D6D0C4] dark:text-stone-600">•</span>
                      <span className="inline-flex items-center gap-0.5 font-bold text-[#B45309] dark:text-amber-400">
                        <Star className="h-3 w-3 fill-[#D97706] text-[#D97706]" />
                        {exam.rating}
                      </span>
                    </div>
                  </div>

                  {/* Action */}
                  <div className="sm:pl-2 shrink-0 flex items-center justify-end">
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white dark:bg-[#141C19] border border-[#D6D0C4] dark:border-[#2A3B34] group-hover:bg-[#065F46] group-hover:border-[#065F46] group-hover:text-white text-xs font-bold text-[#1C1917] dark:text-stone-100 transition-colors">
                      Open Tests
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Real-Time Sarkari Notifications Board */}
      <LatestNotificationsSection className="bg-[#FAF8F4] dark:bg-[#0E1412] border-b border-[#E6E1D6] dark:border-[#24322C]" />

      {/* 5. Ruled Student Utility Tools Index */}
      <section className="py-14 sm:py-20 bg-[#F4F0E8] dark:bg-[#111916] border-b border-[#E6E1D6] dark:border-[#24322C]">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-9">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#92400E] dark:text-amber-400 mb-1.5 flex items-center gap-1.5">
                <Wrench className="h-3.5 w-3.5" /> Free Form Utilities
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-[#1C1917] dark:text-white">
                Online Form Filling Tools
              </h2>
              <p className="text-sm text-[#57534E] dark:text-stone-400 mt-1.5 max-w-2xl">
                Online exam form bharte waqt photo resize, PDF size kam karne aur exact age calculate karne ke liye 4 fast tools.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ECFDF5] dark:bg-[#064E3B]/40 border border-[#A7F3D0] dark:border-emerald-800 text-xs font-bold text-[#065F46] dark:text-emerald-300">
                <Lock className="h-3.5 w-3.5" />
                100% Browser Private
              </span>
              <Link href="/tools">
                <Button className="rounded-lg bg-[#1C1917] hover:bg-[#065F46] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm gap-1.5">
                  Open Tools Hub <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#141C19] border border-[#D6D0C4] dark:border-[#24322C] overflow-hidden divide-y divide-[#E6E1D6] dark:divide-[#24322C]">
            {utilityTools.map((tool) => {
              const Icon = tool.icon
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group flex flex-col sm:flex-row sm:items-center gap-4 px-5 sm:px-6 py-4 sm:py-5 hover:bg-[#FAF8F4] dark:hover:bg-[#18231F] transition-colors"
                >
                  <div className="flex items-center gap-4 sm:w-72 shrink-0">
                    <span className="text-xs font-black tabular-nums text-[#B45309] dark:text-amber-400 w-6">
                      {tool.num}
                    </span>
                    <div className="h-10 w-10 rounded-lg bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#065F46] dark:text-emerald-300 flex items-center justify-center shrink-0 group-hover:bg-[#065F46] group-hover:text-white transition-colors">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-extrabold text-sm sm:text-base text-[#1C1917] dark:text-white group-hover:text-[#065F46] dark:group-hover:text-emerald-400 transition-colors">
                      {tool.title}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm text-[#57534E] dark:text-stone-400 flex-1 leading-relaxed">
                    {tool.desc}
                  </p>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded bg-[#F5F1E8] dark:bg-stone-800 text-[#57534E] dark:text-stone-300 border border-[#E6E1D6] dark:border-stone-700 whitespace-nowrap">
                      {tool.spec}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#065F46] dark:text-emerald-400">
                      Use
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* 6. Editorial Ruled "Why Sarkari Spark" Manifesto */}
      <section className="py-14 sm:py-20 bg-white dark:bg-[#141C19] border-b border-[#E6E1D6] dark:border-[#24322C]">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mb-12">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#065F46] dark:text-emerald-400 mb-1.5 flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5" /> Why Aspirants Choose Us
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-[#1C1917] dark:text-white">
              Taiyari Wahi, Jo Selection Dilwaye
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] dark:text-stone-400 mt-2">
              Har aspirant ko seedha, fast aur distraction-free mock test aur job update experience dene ke liye banaya gaya.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
            {trustPillars.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.num}
                  className="pt-5 border-t-2 border-[#E6E1D6] dark:border-[#24322C] hover:border-[#065F46] dark:hover:border-emerald-500 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-black tracking-widest text-[#92400E] dark:text-amber-400 tabular-nums">
                      {item.num}
                    </span>
                    <Icon className="h-5 w-5 text-[#065F46] dark:text-emerald-400" />
                  </div>
                  <h3 className="text-lg font-extrabold text-[#1C1917] dark:text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#57534E] dark:text-stone-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 7. Warm Parchment Testimonials */}
      <section className="py-14 sm:py-20 bg-[#FAF8F4] dark:bg-[#0E1412] border-b border-[#E6E1D6] dark:border-[#24322C]">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-11">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#92400E] dark:text-amber-400 mb-1.5">
              Student Stories
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-[#1C1917] dark:text-white">
              Hamare Toppers Ki Zubani
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayReviews.map((rev: any, index: number) => (
              <figure
                key={rev.id || rev._id || index}
                className="rounded-xl bg-[#F4F0E8] dark:bg-[#141C19] border border-[#E6E1D6] dark:border-[#24322C] p-6 sm:p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-0.5">
                      {[...Array(rev.score || 5)].map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 fill-[#D97706] text-[#D97706]"
                        />
                      ))}
                    </div>
                    <span
                      aria-hidden="true"
                      className="text-4xl font-serif leading-none text-[#065F46]/30 dark:text-emerald-400/30 select-none"
                    >
                      &ldquo;
                    </span>
                  </div>
                  <blockquote className="text-sm sm:text-[15px] text-[#292524] dark:text-stone-200 leading-relaxed mb-6">
                    {rev.testimonial}
                  </blockquote>
                </div>

                <figcaption className="flex items-center gap-3 pt-4 border-t border-[#E6E1D6] dark:border-[#24322C]">
                  <div className="h-10 w-10 rounded-full bg-[#065F46] text-[#FEF3C7] font-extrabold text-sm flex items-center justify-center shrink-0">
                    {rev.studentName ? rev.studentName.charAt(0).toUpperCase() : "S"}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-[#1C1917] dark:text-white truncate">
                      {rev.studentName}
                    </p>
                    <p className="text-xs font-semibold text-[#065F46] dark:text-emerald-400 truncate">
                      {rev.exam}
                    </p>
                    {rev.city && (
                      <p className="text-[11px] text-[#78716C] dark:text-stone-400 truncate">
                        {rev.city}
                      </p>
                    )}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Two-Column Hairline FAQ Section */}
      <section className="py-14 sm:py-20 bg-white dark:bg-[#141C19] border-b border-[#E6E1D6] dark:border-[#24322C]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#065F46] dark:text-emerald-400 mb-1.5">
                Help Desk
              </p>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#1C1917] dark:text-white mb-3">
                Aksar Pooche Jane Wale Sawal
              </h2>
              <p className="text-sm text-[#57534E] dark:text-stone-400 leading-relaxed mb-5">
                Koi aur sawal ya feedback ho to seedha humse contact karein — hamari team aapki madad ke liye ready hai.
              </p>
              <Link href="/contact">
                <Button
                  variant="outline"
                  className="rounded-lg border-[#D6D0C4] dark:border-[#2A3B34] hover:border-[#065F46] text-[#065F46] dark:text-emerald-400 font-bold text-xs gap-1.5"
                >
                  Contact Support <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#E6E1D6] dark:divide-[#24322C] border-y border-[#E6E1D6] dark:border-[#24322C]">
              {faqs.map((faq) => {
                const isOpen = openItems.has(faq._id)
                return (
                  <div key={faq._id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => handleToggleFaq(faq._id)}
                      className="w-full py-5 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#1C1917] dark:text-white hover:text-[#065F46] dark:hover:text-emerald-400 transition-colors"
                    >
                      <span>{faq.question}</span>
                      <span className="h-7 w-7 rounded-md border border-[#D6D0C4] dark:border-[#2A3B34] flex items-center justify-center shrink-0 text-[#065F46] dark:text-emerald-400">
                        {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      </span>
                    </button>
                    <div
                      className={`grid transition-all duration-300 ease-in-out ${
                        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="pb-5 pr-10 text-sm text-[#57534E] dark:text-stone-300 leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 9. Classic Forest Emerald Closing Banner */}
      <section className="relative overflow-hidden bg-[#0D2620] text-[#FAF8F4] py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(#D97706_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.08] pointer-events-none"
        />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl">
              <span className="inline-block px-2.5 py-1 rounded bg-[#D97706] text-[#1C1917] font-extrabold text-[10px] uppercase tracking-widest mb-4">
                Start Today
              </span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight text-white mb-3">
                Apni Sarkari Naukri Ki Taiyari Aaj Hi Shuru Karein
              </h2>
              <p className="text-sm sm:text-base text-[#D1FAE5]/80 leading-relaxed">
                Timed mock tests, real-time vacancy & result alerts, aur free student form utilities — ek hi bharosemand study desk par.
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-5 text-xs font-semibold text-[#D1FAE5]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#FDE68A]" />
                  Bilingual Tests
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#FDE68A]" />
                  Instant Analysis
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#FDE68A]" />
                  Private Form Tools
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <Link href="/register">
                <Button
                  size="lg"
                  className="w-full sm:w-auto lg:w-56 h-12 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#1C1917] font-extrabold text-sm gap-2 shadow-lg"
                >
                  Create Free Account
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/exams">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto lg:w-56 h-12 rounded-xl border border-[#2D5E51] bg-transparent hover:bg-[#065F46] text-white font-bold text-sm"
                >
                  Browse Mock Tests
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
