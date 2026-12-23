"use client"

import React, { useState, useRef, useEffect } from "react"
import {
  FileText,
  Download,
  Minimize2,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  Zap,
  AlertCircle,
} from "lucide-react"
import jsPDF from "jspdf"

type CompressionLevel = "extreme" | "recommended" | "low"

const PRESETS: Record<CompressionLevel, { scale: number; quality: number; targetKb: number }> = {
  extreme: { scale: 0.9, quality: 0.42, targetKb: 100 },
  recommended: { scale: 1.2, quality: 0.62, targetKb: 200 },
  low: { scale: 1.5, quality: 0.8, targetKb: 500 },
}

export default function PdfCompressorTool() {
  const [file, setFile] = useState<File | null>(null)
  const [originalSize, setOriginalSize] = useState<number>(0)
  const [compressionLevel, setCompressionLevel] = useState<CompressionLevel>("recommended")
  const [customTargetKb, setCustomTargetKb] = useState<number>(200)

  const [isCompressing, setIsCompressing] = useState<boolean>(false)
  const [progressText, setProgressText] = useState<string>("")
  const [errorMessage, setErrorMessage] = useState<string>("")
  const [noticeMessage, setNoticeMessage] = useState<string>("")
  const [compressedBlobUrl, setCompressedBlobUrl] = useState<string>("")
  const [compressedSize, setCompressedSize] = useState<number>(0)
  const [reductionPercent, setReductionPercent] = useState<number>(0)
  const [pageCount, setPageCount] = useState<number>(0)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const activeUrlRef = useRef<string>("")

  // Revoke object URL on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      if (activeUrlRef.current) {
        URL.revokeObjectURL(activeUrlRef.current)
      }
    }
  }, [])

  const updateBlobUrl = (blob: Blob) => {
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current)
    }
    const url = URL.createObjectURL(blob)
    activeUrlRef.current = url
    setCompressedBlobUrl(url)
  }

  const handleFile = (uploadedFile: File) => {
    if (
      uploadedFile.type !== "application/pdf" &&
      !uploadedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setErrorMessage("Kripya ek valid PDF (.pdf) document select karein.")
      return
    }
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current)
      activeUrlRef.current = ""
    }
    setFile(uploadedFile)
    setOriginalSize(uploadedFile.size)
    setCompressedBlobUrl("")
    setCompressedSize(0)
    setReductionPercent(0)
    setPageCount(0)
    setErrorMessage("")
    setNoticeMessage("")
  }

  // Render PDF pages to compressed JPEGs and rebuild a valid PDF via jsPDF
  const buildCompressedPdf = async (
    pdf: any,
    scale: number,
    quality: number,
    onProgress?: (pageNum: number, total: number) => void
  ): Promise<Blob> => {
    const total = pdf.numPages
    let outPdf: jsPDF | null = null

    for (let pageNum = 1; pageNum <= total; pageNum++) {
      if (onProgress) onProgress(pageNum, total)
      const page = await pdf.getPage(pageNum)

      // Original page dimensions in points (72 pt = 1 in)
      const baseViewport = page.getViewport({ scale: 1.0 })
      const widthPt = baseViewport.width
      const heightPt = baseViewport.height
      const orientation = widthPt >= heightPt ? "landscape" : "portrait"

      // Render at capped scale so huge pages don't exhaust browser memory
      const maxDimPx = 1800
      const effectiveScale = Math.min(
        scale,
        maxDimPx / Math.max(widthPt, heightPt, 1)
      )
      const viewport = page.getViewport({ scale: Math.max(0.5, effectiveScale) })

      const canvas = document.createElement("canvas")
      canvas.width = Math.max(1, Math.round(viewport.width))
      canvas.height = Math.max(1, Math.round(viewport.height))
      const ctx = canvas.getContext("2d")
      if (!ctx) {
        throw new Error("Canvas context unavailable in this browser.")
      }

      // White background prevents transparent PDF pages turning black in JPEG
      ctx.fillStyle = "#FFFFFF"
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      await page.render({ canvasContext: ctx, viewport }).promise
      const jpegDataUrl = canvas.toDataURL("image/jpeg", quality)

      if (!outPdf) {
        outPdf = new jsPDF({
          orientation,
          unit: "pt",
          format: [widthPt, heightPt],
          compress: true,
        })
      } else {
        outPdf.addPage([widthPt, heightPt], orientation)
      }

      outPdf.addImage(jpegDataUrl, "JPEG", 0, 0, widthPt, heightPt, undefined, "FAST")

      // Free canvas memory eagerly
      canvas.width = 0
      canvas.height = 0
    }

    if (!outPdf) {
      throw new Error("PDF me koi pages nahi mile.")
    }

    return outPdf.output("blob")
  }

  const handleCompress = async () => {
    if (!file) return
    setIsCompressing(true)
    setErrorMessage("")
    setNoticeMessage("")
    setProgressText("PDF load ho raha hai...")

    try {
      const arrayBuffer = await file.arrayBuffer()
      const pdfjsLib: any = await import("pdfjs-dist")
      pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js"

      const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(arrayBuffer),
        useSystemFonts: true,
      }).promise

      setPageCount(pdf.numPages)

      const preset = PRESETS[compressionLevel]
      const targetBytes = Math.max(20, customTargetKb) * 1024

      // Try progressive (scale, quality) steps to hit target KB while staying readable
      const attempts = [
        { scale: preset.scale, quality: preset.quality },
        { scale: Math.max(0.75, preset.scale * 0.8), quality: Math.max(0.32, preset.quality - 0.14) },
        { scale: Math.max(0.65, preset.scale * 0.65), quality: 0.28 },
      ]

      let bestBlob: Blob | null = null

      for (let i = 0; i < attempts.length; i++) {
        const { scale, quality } = attempts[i]
        const blob = await buildCompressedPdf(pdf, scale, quality, (p, total) => {
          setProgressText(
            attempts.length > 1 && i > 0
              ? `Optimizing size (Pass ${i + 1}) — Page ${p}/${total}...`
              : `Compressing Page ${p}/${total}...`
          )
        })

        if (!bestBlob || blob.size < bestBlob.size) {
          bestBlob = blob
        }

        // Stop as soon as target size is met
        if (blob.size <= targetBytes) {
          break
        }
      }

      if (!bestBlob) {
        throw new Error("Compression output generate nahi ho paya.")
      }

      // If original was already smaller (e.g. tiny vector PDF), keep original safely
      if (bestBlob.size >= originalSize) {
        const originalBlob = new Blob([arrayBuffer], { type: "application/pdf" })
        updateBlobUrl(originalBlob)
        setCompressedSize(originalBlob.size)
        setReductionPercent(0)
        setNoticeMessage(
          "Ye PDF pehle se hi kaafi optimized hai, isliye original valid copy rakhi gayi hai taaki quality kharab na ho."
        )
      } else {
        updateBlobUrl(bestBlob)
        setCompressedSize(bestBlob.size)
        const savedPercent = Math.round(((originalSize - bestBlob.size) / originalSize) * 100)
        setReductionPercent(savedPercent)

        if (bestBlob.size > targetBytes) {
          setNoticeMessage(
            `Minimum readable size ${(bestBlob.size / 1024).toFixed(1)} KB tak compress hua (target ${customTargetKb} KB se thoda upar kyunki pages zyada ya dense hain).`
          )
        }
      }
    } catch (err: any) {
      console.error("PDF compression error:", err)
      if (err?.name === "PasswordException") {
        setErrorMessage("Ye PDF password-protected hai. Kripya pehle password hata kar upload karein.")
      } else if (err?.name === "InvalidPDFException") {
        setErrorMessage("Ye valid PDF file nahi lag rahi ya corrupt hai. Kripya doosri PDF try karein.")
      } else {
        setErrorMessage("PDF compress karte samay problem aayi. Kripya doosri PDF file try karein.")
      }
    } finally {
      setIsCompressing(false)
      setProgressText("")
    }
  }

  const handleDownload = () => {
    if (!compressedBlobUrl || !file) return
    const a = document.createElement("a")
    a.href = compressedBlobUrl
    a.download = `compressed-${file.name}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  return (
    <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xl overflow-hidden p-6 md:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-stone-100 dark:border-stone-800 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold mb-2">
            <Minimize2 className="w-3.5 h-3.5" />
            Real Client-Side PDF Compression
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight">
            Sarkari PDF Size Decreaser &amp; Compressor
          </h2>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
            Marksheet, caste certificate ya documents ko real PDF.js rendering + JPEG optimization se valid, openable smaller PDF me compress karein.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800">
            <ShieldCheck className="w-4 h-4" /> 100% Secure • Private
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input & Controls */}
        <div className="lg:col-span-7 space-y-6">
          {/* File Upload Zone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-emerald-200 dark:border-emerald-900/60 hover:border-emerald-500 dark:hover:border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/20 rounded-2xl p-8 text-center cursor-pointer transition-all group"
          >
            <input
              ref={fileInputRef}
              id="pdf-compressor-input"
              name="pdfToCompress"
              aria-label="Upload PDF file to compress"
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFile(e.target.files[0])
                }
                e.target.value = ""
              }}
            />
            <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-emerald-800 text-white flex items-center justify-center shadow-lg shadow-emerald-800/30 group-hover:scale-110 transition-transform">
              <FileText className="w-7 h-7" />
            </div>
            <p className="text-base font-extrabold text-stone-900 dark:text-white break-all">
              {file ? file.name : "PDF File Yahan Select Karein"}
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Supports scanned &amp; multi-page PDF documents (Marksheet, Certificate, Form)
            </p>
            {file && (
              <span className="inline-block mt-3 px-3 py-1 rounded-full bg-stone-200 dark:bg-stone-800 text-xs font-bold text-stone-700 dark:text-stone-300 tabular-nums">
                Original Size: {(originalSize / 1024).toFixed(1)} KB ({(originalSize / (1024 * 1024)).toFixed(2)} MB)
              </span>
            )}
          </div>

          {errorMessage && (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 flex items-start gap-2.5 text-xs text-rose-800 dark:text-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
              <p className="font-medium leading-relaxed">{errorMessage}</p>
            </div>
          )}

          {/* Compression Presets */}
          <div>
            <p className="block text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider mb-3">
              Compression Mode Chunein:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => {
                  setCompressionLevel("extreme")
                  setCustomTargetKb(PRESETS.extreme.targetKb)
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  compressionLevel === "extreme"
                    ? "border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/40 ring-2 ring-emerald-600/20"
                    : "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950"
                }`}
              >
                <span className="block text-xs font-extrabold text-stone-900 dark:text-white">
                  Super Low Size
                </span>
                <span className="text-[11px] text-stone-500 dark:text-stone-400 block mt-0.5">
                  Target &lt; 100 KB
                </span>
                <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold block mt-1">
                  For strict form limits
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCompressionLevel("recommended")
                  setCustomTargetKb(PRESETS.recommended.targetKb)
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  compressionLevel === "recommended"
                    ? "border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/40 ring-2 ring-emerald-600/20"
                    : "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950"
                }`}
              >
                <span className="block text-xs font-extrabold text-stone-900 dark:text-white">
                  Recommended
                </span>
                <span className="text-[11px] text-stone-500 dark:text-stone-400 block mt-0.5">
                  Target &lt; 200 KB
                </span>
                <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold block mt-1">
                  Balanced text clarity
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCompressionLevel("low")
                  setCustomTargetKb(PRESETS.low.targetKb)
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  compressionLevel === "low"
                    ? "border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/40 ring-2 ring-emerald-600/20"
                    : "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950"
                }`}
              >
                <span className="block text-xs font-extrabold text-stone-900 dark:text-white">
                  High Quality
                </span>
                <span className="text-[11px] text-stone-500 dark:text-stone-400 block mt-0.5">
                  Target &lt; 500 KB
                </span>
                <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold block mt-1">
                  Best readable output
                </span>
              </button>
            </div>
          </div>

          {/* Custom KB Target */}
          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-800">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="pdf-target-kb" className="text-xs font-bold text-stone-700 dark:text-stone-300">
                Custom Target Maximum Size (KB):
              </label>
              <span className="text-xs font-extrabold text-emerald-800 dark:text-emerald-400 tabular-nums">
                {customTargetKb} KB
              </span>
            </div>
            <input
              id="pdf-target-kb"
              name="targetKb"
              type="range"
              min="50"
              max="1000"
              step="25"
              value={customTargetKb}
              onChange={(e) => setCustomTargetKb(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400 mt-1 font-semibold">
              <span>50 KB</span>
              <span>200 KB</span>
              <span>500 KB</span>
              <span>1000 KB</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCompress}
            disabled={!file || isCompressing}
            className="w-full py-4 px-6 rounded-2xl bg-emerald-800 hover:bg-emerald-900 text-white font-extrabold text-sm shadow-lg shadow-emerald-800/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isCompressing ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                {progressText || "Compressing PDF..."}
              </>
            ) : (
              <>
                <Zap className="w-5 h-5" />
                Compress PDF Now
              </>
            )}
          </button>
        </div>

        {/* Right Column: Result Card */}
        <div className="lg:col-span-5 flex flex-col justify-between p-6 rounded-3xl bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block mb-4">
              Compression Summary
            </span>

            {compressedBlobUrl ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-center">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800 text-white text-xs font-black mb-2 shadow-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    {reductionPercent > 0 ? `${reductionPercent}% Reduced` : "Already Optimized"}
                  </span>
                  <p className="text-xs text-emerald-900 dark:text-emerald-300 font-semibold">
                    {pageCount > 0 ? `${pageCount} page${pageCount > 1 ? "s" : ""} • ` : ""}
                    Valid PDF ready to download &amp; upload.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                    <span className="text-stone-400 block text-[10px] uppercase font-bold">Pehle (Original)</span>
                    <span className="font-extrabold text-stone-700 dark:text-stone-300 text-base tabular-nums">
                      {(originalSize / 1024).toFixed(1)} KB
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800">
                    <span className="text-emerald-700 dark:text-emerald-400 block text-[10px] uppercase font-bold">
                      Baad Me (Output)
                    </span>
                    <span className="font-black text-emerald-800 dark:text-emerald-300 text-base tabular-nums">
                      {(compressedSize / 1024).toFixed(1)} KB
                    </span>
                  </div>
                </div>

                {noticeMessage && (
                  <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 leading-relaxed font-medium">
                    {noticeMessage}
                  </div>
                )}
              </div>
            ) : (
              <div className="py-12 text-center text-stone-400">
                <Minimize2 className="w-12 h-12 mx-auto mb-2 opacity-40" />
                <p className="text-xs font-medium">
                  PDF file upload karein aur &quot;Compress PDF Now&quot; dabayein
                </p>
              </div>
            )}
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!compressedBlobUrl}
              className="w-full py-3.5 px-6 rounded-2xl bg-stone-900 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-100 text-white dark:text-stone-900 font-extrabold text-sm shadow-md flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <Download className="w-4 h-4" />
              Download Compressed PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
