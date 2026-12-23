"use client"

import React, { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"
import ImageResizerTool from "@/components/tools/ImageResizerTool"
import PdfCompressorTool from "@/components/tools/PdfCompressorTool"
import PdfToWordTool from "@/components/tools/PdfToWordTool"
import AgeCalculatorTool from "@/components/tools/AgeCalculatorTool"
import {
  Wrench,
  Image as ImageIcon,
  Minimize2,
  FileType,
  Calculator,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  Loader2,
} from "lucide-react"

type ToolTab = "photo-resizer" | "pdf-compressor" | "pdf-to-word" | "age-calculator"

interface ToolMeta {
  id: ToolTab
  name: string
  shortTitle: string
  icon: any
  badge: string
  color: string
  description: string
}

const TOOLS_LIST: ToolMeta[] = [
  {
    id: "photo-resizer",
    name: "Sarkari Photo & Sign Resizer",
    shortTitle: "Photo Resizer (20-50 KB)",
    icon: ImageIcon,
    badge: "🔥 Most Popular",
    color: "from-emerald-800 to-emerald-800",
    description: "SSC, Police, Railway ke liye 20KB-50KB me photo compress karein aur Name-Date add karein.",
  },
  {
    id: "pdf-compressor",
    name: "PDF Size Decreaser (Compressor)",
    shortTitle: "PDF Compressor (<200 KB)",
    icon: Minimize2,
    badge: "⚡ Fast & Lossless",
    color: "from-emerald-600 to-teal-600",
    description: "Marksheet, Caste Certificate ya documents ka PDF size 100KB-200KB ke andar reduce karein.",
  },
  {
    id: "pdf-to-word",
    name: "PDF to Word (.DOC) Converter",
    shortTitle: "PDF to Word",
    icon: FileType,
    badge: "✏️ Editable",
    color: "from-emerald-800 to-emerald-900",
    description: "PDF documents se text extract karke editable Microsoft Word (.doc) format me download karein.",
  },
  {
    id: "age-calculator",
    name: "Govt Job Age Calculator",
    shortTitle: "Age Calculator",
    icon: Calculator,
    badge: "🎯 Cutoff Date",
    color: "from-amber-500 to-orange-600",
    description: "Cutoff date tak exact age (Saal, Mahine, Din) aur category-wise relaxation eligibility check karein.",
  },
]

function ToolsContent() {
  const searchParams = useSearchParams()
  const tabFromUrl = searchParams?.get("tab") as ToolTab
  const initialTab: ToolTab =
    tabFromUrl && TOOLS_LIST.some((t) => t.id === tabFromUrl) ? tabFromUrl : "photo-resizer"
  const [activeTab, setActiveTab] = useState<ToolTab>(initialTab)

  // Update tab if URL param changes
  useEffect(() => {
    const tabFromUrl = searchParams?.get("tab") as ToolTab
    if (tabFromUrl && TOOLS_LIST.some((t) => t.id === tabFromUrl)) {
      setActiveTab(tabFromUrl)
    }
  }, [searchParams])

  const handleTabSelect = (toolId: ToolTab) => {
    setActiveTab(toolId)
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href)
      url.searchParams.set("tab", toolId)
      window.history.pushState({}, "", url.toString())
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col justify-between">
      <Navbar />

      <main className="flex-1 py-8 md:py-12">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Hero Banner */}
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-300 text-xs font-black uppercase tracking-wider mb-4 shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              Sarkari Spark Student Tools Hub
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-stone-900 dark:text-white tracking-tight leading-tight">
              Online Sarkari Exam <span className="bg-gradient-to-r from-emerald-800 to-teal-800 bg-clip-text text-transparent">Utility Tools</span>
            </h1>
            <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400 mt-3 leading-relaxed">
              Government exam form filling ke liye zaroori sabhi tools — Photo resizer, 20KB-50KB signature compressor, PDF size reducer, PDF to Word converter aur Age Calculator. 100% Free & Private.
            </p>
          </div>

          {/* Tools Navigation Tabs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
            {TOOLS_LIST.map((tool) => {
              const Icon = tool.icon
              const isActive = activeTab === tool.id

              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => handleTabSelect(tool.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between group ${
                    isActive
                      ? "border-emerald-800 dark:border-emerald-500 bg-white dark:bg-stone-900 shadow-lg shadow-emerald-800/10 ring-2 ring-emerald-600/30"
                      : "border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-stone-900/60 hover:border-stone-300 dark:hover:border-stone-700 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm bg-gradient-to-tr ${tool.color}`}
                    >
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <span
                      className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                        isActive
                          ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300"
                          : "bg-stone-100 dark:bg-stone-800 text-stone-500"
                      }`}
                    >
                      {tool.badge}
                    </span>
                  </div>

                  <div>
                    <h3
                      className={`text-xs font-black leading-tight line-clamp-1 ${
                        isActive ? "text-emerald-800 dark:text-emerald-400" : "text-stone-800 dark:text-stone-200"
                      }`}
                    >
                      {tool.shortTitle}
                    </h3>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Active Tool View */}
          <div className="mb-14">
            {activeTab === "photo-resizer" && <ImageResizerTool />}
            {activeTab === "pdf-compressor" && <PdfCompressorTool />}
            {activeTab === "pdf-to-word" && <PdfToWordTool />}
            {activeTab === "age-calculator" && <AgeCalculatorTool />}
          </div>

          {/* Features Highlights / FAQ Box */}
          <div className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 sm:p-8 shadow-sm">
            <h3 className="text-lg font-extrabold text-stone-900 dark:text-white mb-6 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-emerald-800" />
              Sarkari Form Filling — Important Guidelines & FAQs:
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-stone-600 dark:text-stone-400">
              <div className="space-y-1.5 p-4 rounded-2xl bg-stone-50 dark:bg-stone-950/60 border border-stone-100 dark:border-stone-800/80">
                <span className="font-bold text-stone-900 dark:text-white block text-sm">
                  1. Photo & Signature Size Rules:
                </span>
                <p>
                  Adhikansh SSC, UP Police aur Railway exam forms me passport photo <strong>20 KB se 50 KB</strong> aur signature <strong>10 KB se 20 KB</strong> ke beech maangi jaati hai. Hamaara resizer tool automatic target size ensure karta hai.
                </p>
              </div>

              <div className="space-y-1.5 p-4 rounded-2xl bg-stone-50 dark:bg-stone-950/60 border border-stone-100 dark:border-stone-800/80">
                <span className="font-bold text-stone-900 dark:text-white block text-sm">
                  2. Photo par Name aur Date:
                </span>
                <p>
                  SSC aur Police exams me photo par candidate ka naam aur date of photo (DOP) hona mandatory hota hai. Hamare tool me &quot;Name &amp; Date on Photo&quot; checkbox tick karke ek click me ise generate kar sakte hain.
                </p>
              </div>

              <div className="space-y-1.5 p-4 rounded-2xl bg-stone-50 dark:bg-stone-950/60 border border-stone-100 dark:border-stone-800/80">
                <span className="font-bold text-stone-900 dark:text-white block text-sm">
                  3. 100% Client-Side Privacy:
                </span>
                <p>
                  Aapki private photos aur documents kisi bhi server par store nahi hoti hain. Sabhi processing aapke device ke browser me direct hoti hai jisse aapka data 100% secure rehta hai.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default function ToolsHubPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-stone-50 dark:bg-stone-950 flex flex-col items-center justify-center p-6 text-center">
          <Loader2 className="w-10 h-10 text-emerald-800 animate-spin mb-4" />
          <h2 className="text-xl font-bold text-stone-900 dark:text-white">Loading Sarkari Spark Tools...</h2>
          <p className="text-sm text-stone-500 mt-1">Please wait while the utility workspace prepares.</p>
        </div>
      }
    >
      <ToolsContent />
    </Suspense>
  )
}
