"use client"

import React, { useState, useRef, useEffect } from "react"
import {
  Upload,
  Download,
  Image as ImageIcon,
  Sliders,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  FileText,
  AlertCircle,
  Eye,
} from "lucide-react"

interface Preset {
  id: string
  name: string
  width: number
  height: number
  minKb: number
  maxKb: number
  description: string
}

const PRESETS: Preset[] = [
  {
    id: "custom",
    name: "Custom Settings (Apni Marzi Se)",
    width: 350,
    height: 450,
    minKb: 20,
    maxKb: 50,
    description: "Apna manpasand width, height aur KB target set karein.",
  },
  {
    id: "ssc_photo",
    name: "SSC CGL / GD / CHSL Photo (20 - 50 KB)",
    width: 350,
    height: 450,
    minKb: 20,
    maxKb: 50,
    description: "SSC standard dimensions (3.5 cm x 4.5 cm), size 20KB to 50KB.",
  },
  {
    id: "ssc_sign",
    name: "SSC Signature (10 - 20 KB)",
    width: 400,
    height: 200,
    minKb: 10,
    maxKb: 20,
    description: "SSC standard signature (4.0 cm x 2.0 cm), size 10KB to 20KB.",
  },
  {
    id: "uppolice_photo",
    name: "UP Police Constable / SI Photo (20 - 50 KB)",
    width: 350,
    height: 450,
    minKb: 20,
    maxKb: 50,
    description: "UPPRPB exam portal photo guidelines (20KB - 50KB).",
  },
  {
    id: "uppolice_sign",
    name: "UP Police Signature (5 - 20 KB)",
    width: 350,
    height: 150,
    minKb: 5,
    maxKb: 20,
    description: "UP Police signature guidelines (5KB - 20KB).",
  },
  {
    id: "railway_photo",
    name: "Railway RRB NTPC / Group D Photo (20 - 50 KB)",
    width: 320,
    height: 400,
    minKb: 20,
    maxKb: 50,
    description: "RRB application portal photo specifications.",
  },
  {
    id: "upsc_photo",
    name: "UPSC / State PCS Photo (20 - 100 KB)",
    width: 350,
    height: 450,
    minKb: 20,
    maxKb: 100,
    description: "UPSC One Time Registration (OTR) photo standards.",
  },
]

export default function ImageResizerTool() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [originalUrl, setOriginalUrl] = useState<string>("")
  const [originalSize, setOriginalSize] = useState<number>(0)
  const [originalDims, setOriginalDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 })

  const [selectedPreset, setSelectedPreset] = useState<string>("ssc_photo")
  const [targetWidth, setTargetWidth] = useState<number>(350)
  const [targetHeight, setTargetHeight] = useState<number>(450)
  const [keepAspect, setKeepAspect] = useState<boolean>(true)
  const [targetMaxKb, setTargetMaxKb] = useState<number>(50)
  const [targetFormat, setTargetFormat] = useState<"jpeg" | "png">("jpeg")

  // Name & Date on Photo Feature (SSC Requirement)
  const [addNameDate, setAddNameDate] = useState<boolean>(false)
  const [candidateName, setCandidateName] = useState<string>("")
  const [photoDate, setPhotoDate] = useState<string>("")

  // Output Result
  const [outputUrl, setOutputUrl] = useState<string>("")
  const [outputSize, setOutputSize] = useState<number>(0)
  const [isProcessing, setIsProcessing] = useState<boolean>(false)

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // Handle Preset Change
  const handlePresetChange = (presetId: string) => {
    setSelectedPreset(presetId)
    const preset = PRESETS.find((p) => p.id === presetId)
    if (preset && presetId !== "custom") {
      setTargetWidth(preset.width)
      setTargetHeight(preset.height)
      setTargetMaxKb(preset.maxKb)
    }
  }

  // Handle File Upload
  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Kripya valid image file (JPG, PNG) chunein.")
      return
    }
    setSelectedFile(file)
    setOriginalSize(file.size)

    const url = URL.createObjectURL(file)
    setOriginalUrl(url)

    const img = new Image()
    img.onload = () => {
      setOriginalDims({ w: img.width, h: img.height })
      if (selectedPreset === "custom") {
        setTargetWidth(img.width)
        setTargetHeight(img.height)
      }
    }
    img.src = url
  }

  // Width change with aspect ratio
  const handleWidthChange = (w: number) => {
    setTargetWidth(w)
    if (keepAspect && originalDims.w > 0) {
      setTargetHeight(Math.round((w / originalDims.w) * originalDims.h))
    }
  }

  // Height change with aspect ratio
  const handleHeightChange = (h: number) => {
    setTargetHeight(h)
    if (keepAspect && originalDims.h > 0) {
      setTargetWidth(Math.round((h / originalDims.h) * originalDims.w))
    }
  }

  // Compress & Resize Processing
  const processImage = () => {
    if (!originalUrl || !targetWidth || !targetHeight) return
    setIsProcessing(true)

    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      const canvas = document.createElement("canvas")
      canvas.width = targetWidth
      canvas.height = targetHeight
      const ctx = canvas.getContext("2d")
      if (!ctx) {
        setIsProcessing(false)
        return
      }

      // Fill white background (useful for transparent PNG to JPG conversion)
      ctx.fillStyle = "#ffffff"
      ctx.fillRect(0, 0, targetWidth, targetHeight)

      // Draw Main Image
      if (addNameDate && candidateName.trim()) {
        // Reserve 18% bottom space for Name & Date banner
        const bannerHeight = Math.max(38, Math.round(targetHeight * 0.18))
        const imageDrawHeight = targetHeight - bannerHeight

        ctx.drawImage(img, 0, 0, targetWidth, imageDrawHeight)

        // Draw White Banner at bottom
        ctx.fillStyle = "#ffffff"
        ctx.fillRect(0, imageDrawHeight, targetWidth, bannerHeight)

        // Thin top border on banner
        ctx.strokeStyle = "#cbd5e1"
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(0, imageDrawHeight)
        ctx.lineTo(targetWidth, imageDrawHeight)
        ctx.stroke()

        // Text styling
        ctx.fillStyle = "#000000"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"

        const fontSize = Math.max(11, Math.round(bannerHeight * 0.36))
        ctx.font = `bold ${fontSize}px sans-serif`

        const nameY = imageDrawHeight + bannerHeight * 0.32
        ctx.fillText(candidateName.toUpperCase(), targetWidth / 2, nameY)

        if (photoDate.trim()) {
          const dateFontSize = Math.max(9, Math.round(fontSize * 0.85))
          ctx.font = `600 ${dateFontSize}px sans-serif`
          const dateY = imageDrawHeight + bannerHeight * 0.74
          ctx.fillText(`DOP: ${photoDate}`, targetWidth / 2, dateY)
        }
      } else {
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight)
      }

      // Smart Compression Loop to hit target KB
      const targetBytes = targetMaxKb * 1024
      const mime = targetFormat === "png" ? "image/png" : "image/jpeg"

      if (mime === "image/png") {
        canvas.toBlob(
          (blob) => {
            if (blob) {
              setOutputUrl(URL.createObjectURL(blob))
              setOutputSize(blob.size)
            }
            setIsProcessing(false)
          },
          "image/png"
        )
      } else {
        // Binary search / iterative quality adjustment for JPG
        let low = 0.1
        let high = 0.98
        let bestBlob: Blob | null = null

        const testQuality = (q: number): Promise<Blob | null> => {
          return new Promise((resolve) => {
            canvas.toBlob((b) => resolve(b), "image/jpeg", q)
          })
        }

        const findOptimalBlob = async () => {
          // Try high quality first
          let blob = await testQuality(0.92)
          if (blob && blob.size <= targetBytes) {
            bestBlob = blob
          } else {
            // Binary search iterations
            for (let i = 0; i < 7; i++) {
              const mid = (low + high) / 2
              blob = await testQuality(mid)
              if (blob) {
                if (blob.size <= targetBytes) {
                  bestBlob = blob
                  low = mid // try for better quality within limit
                } else {
                  high = mid // reduce quality
                }
              }
            }
          }

          // If still null, fallback to lowest
          if (!bestBlob) {
            bestBlob = await testQuality(0.3)
          }

          if (bestBlob) {
            setOutputUrl(URL.createObjectURL(bestBlob))
            setOutputSize(bestBlob.size)
          }
          setIsProcessing(false)
        }

        findOptimalBlob()
      }
    }
    img.src = originalUrl
  }

  // Trigger processing whenever params or photo changes
  useEffect(() => {
    if (originalUrl) {
      processImage()
    }
  }, [
    originalUrl,
    targetWidth,
    targetHeight,
    targetMaxKb,
    targetFormat,
    addNameDate,
    candidateName,
    photoDate,
  ])

  // Download Output
  const handleDownload = () => {
    if (!outputUrl) return
    const a = document.createElement("a")
    a.href = outputUrl
    const ext = targetFormat === "png" ? "png" : "jpg"
    a.download = `sarkari-spark-photo-${targetWidth}x${targetHeight}.${ext}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  return (
    <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xl overflow-hidden p-6 md:p-8">
      {/* Tool Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-stone-100 dark:border-stone-800 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-400 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            100% Free & Client-Side Private
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight">
            Sarkari Photo & Signature Resizer
          </h2>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
            SSC, UP Police, Railway aur UPSC exam forms ke liye exact 20KB-50KB size aur dimensions me photo compress karein.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800">
            <ShieldCheck className="w-4 h-4" /> No Server Upload • 100% Safe
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Controls & Form */}
        <div className="lg:col-span-7 space-y-6">
          {/* File Upload Box */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-emerald-200 dark:border-emerald-900/60 hover:border-emerald-600 dark:hover:border-emerald-500 bg-emerald-50/30 dark:bg-emerald-950/20 rounded-2xl p-6 text-center cursor-pointer transition-all group"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/jpg"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFile(e.target.files[0])
                }
              }}
            />
            <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-emerald-800 text-white flex items-center justify-center shadow-lg shadow-emerald-800/30 group-hover:scale-110 transition-transform">
              <Upload className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-stone-900 dark:text-white">
              {selectedFile ? selectedFile.name : "Apni Photo ya Signature Yahan Upload Karein"}
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Supports JPG, PNG, WEBP (Click ya Drag & Drop)
            </p>
          </div>

          {/* Sarkari Presets Selection */}
          <div>
            <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-2">
              📋 Sarkari Exam Preset Chunein:
            </label>
            <select
              value={selectedPreset}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 text-stone-900 dark:text-white text-sm font-medium focus:ring-2 focus:ring-emerald-600 outline-none"
            >
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1.5">
              {PRESETS.find((p) => p.id === selectedPreset)?.description}
            </p>
          </div>

          {/* Width & Height + Max KB Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-600 dark:text-stone-400 mb-1">
                Width (Pixels)
              </label>
              <input
                type="number"
                value={targetWidth}
                onChange={(e) => handleWidthChange(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-600 dark:text-stone-400 mb-1">
                Height (Pixels)
              </label>
              <input
                type="number"
                value={targetHeight}
                onChange={(e) => handleHeightChange(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-600 dark:text-stone-400 mb-1">
                Target Max Size (KB)
              </label>
              <input
                type="number"
                min="5"
                max="500"
                value={targetMaxKb}
                onChange={(e) => setTargetMaxKb(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 text-sm font-bold text-emerald-800"
              />
            </div>
          </div>

          {/* Aspect ratio lock and format */}
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-stone-600 dark:text-stone-400 bg-stone-50 dark:bg-stone-800/40 p-3 rounded-xl border border-stone-200/60 dark:border-stone-800/60">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={keepAspect}
                onChange={(e) => setKeepAspect(e.target.checked)}
                className="rounded border-stone-300 text-emerald-800 focus:ring-emerald-600"
              />
              <span>Aspect Ratio Lock Rakhein</span>
            </label>

            <div className="flex items-center gap-2">
              <span>Format:</span>
              <button
                type="button"
                onClick={() => setTargetFormat("jpeg")}
                className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                  targetFormat === "jpeg"
                    ? "bg-emerald-800 text-white"
                    : "bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700"
                }`}
              >
                JPG (Recommended)
              </button>
              <button
                type="button"
                onClick={() => setTargetFormat("png")}
                className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                  targetFormat === "png"
                    ? "bg-emerald-800 text-white"
                    : "bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700"
                }`}
              >
                PNG
              </button>
            </div>
          </div>

          {/* SPECIAL FEATURE: SSC/Police Name & Date on Photo */}
          <div className="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40">
            <label className="flex items-center gap-2.5 cursor-pointer select-none mb-3">
              <input
                type="checkbox"
                checked={addNameDate}
                onChange={(e) => setAddNameDate(e.target.checked)}
                className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500"
              />
              <span className="text-xs font-extrabold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                🏷️ Photo par Name aur Date print karein (SSC & Police Form Requirement)
              </span>
            </label>

            {addNameDate && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 pt-3 border-t border-amber-200/50 dark:border-amber-800/40">
                <div>
                  <label className="block text-[11px] font-bold text-amber-900 dark:text-amber-300 mb-1">
                    Candidate Name (Aapka Naam):
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. RAHUL SHARMA"
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-stone-900 font-bold uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-amber-900 dark:text-amber-300 mb-1">
                    Date of Photo (Photo Lene Ki Tareekh):
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 24/10/2026"
                    value={photoDate}
                    onChange={(e) => setPhotoDate(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-stone-900 font-semibold"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Live Preview & Download Card */}
        <div className="lg:col-span-5 flex flex-col justify-between p-6 rounded-3xl bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Live Result Preview
              </span>
              {isProcessing ? (
                <span className="inline-flex items-center gap-1 text-xs text-emerald-800 font-semibold animate-pulse">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Processing...
                </span>
              ) : (
                outputSize > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Ready
                  </span>
                )
              )}
            </div>

            {/* Preview Box */}
            <div className="relative min-h-[260px] max-h-[340px] flex items-center justify-center p-3 rounded-2xl bg-stone-200/50 dark:bg-stone-900/80 border border-stone-300/60 dark:border-stone-800 overflow-hidden">
              {outputUrl ? (
                <img
                  src={outputUrl}
                  alt="Processed Output"
                  className="max-h-[300px] max-w-full object-contain rounded-lg shadow-md"
                />
              ) : (
                <div className="text-center text-stone-400 p-6">
                  <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-xs font-medium">Koi photo upload karein live preview dekhne ke liye</p>
                </div>
              )}
            </div>

            {/* Metrics Comparison */}
            {outputUrl && (
              <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
                <div className="p-3 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Original Size</span>
                  <span className="font-extrabold text-stone-700 dark:text-stone-300 text-sm">
                    {(originalSize / 1024).toFixed(1)} KB
                  </span>
                  <span className="block text-[10px] text-stone-400">
                    {originalDims.w} x {originalDims.h} px
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800">
                  <span className="text-emerald-800 dark:text-emerald-400 block text-[10px] uppercase font-bold">
                    Compressed Size
                  </span>
                  <span className="font-black text-emerald-900 dark:text-emerald-300 text-sm">
                    {(outputSize / 1024).toFixed(1)} KB
                  </span>
                  <span className="block text-[10px] text-emerald-600 dark:text-emerald-400">
                    {targetWidth} x {targetHeight} px
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Download Action */}
          <div className="mt-6">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!outputUrl || isProcessing}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-800 via-emerald-900 to-teal-800 hover:from-emerald-900 hover:to-teal-900 text-white font-extrabold text-sm shadow-lg shadow-emerald-800/30 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
            >
              <Download className="w-4 h-4" />
              Download Resized Photo ({(outputSize / 1024).toFixed(1)} KB)
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
