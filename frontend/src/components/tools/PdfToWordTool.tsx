"use client"

import React, { useState, useRef } from "react"
import {
  FileText,
  Upload,
  Download,
  FileType,
  ShieldCheck,
  RefreshCw,
  Copy,
  Check,
  Sparkles,
  AlertCircle,
  BookOpen,
} from "lucide-react"

interface ParsedLine {
  text: string
  y: number
  height: number
  isHeading: boolean
}

interface ParsedPage {
  pageNumber: number
  paragraphs: { text: string; isHeading: boolean }[]
}

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")

function extractStructuredPage(items: any[]): { text: string; paragraphs: { text: string; isHeading: boolean }[] } {
  const positioned = items
    .filter((item) => item && typeof item.str === "string" && item.str.length > 0 && Array.isArray(item.transform))
    .map((item) => {
      const fontHeight = Math.max(Math.abs(item.height || 0), Math.abs(item.transform[0] || 0), Math.abs(item.transform[3] || 0))
      return {
        str: item.str,
        x: Number(item.transform[4]) || 0,
        y: Number(item.transform[5]) || 0,
        width: Number(item.width) || 0,
        height: fontHeight || 10,
        hasEOL: Boolean(item.hasEOL),
      }
    })

  if (positioned.length === 0) {
    return { text: "", paragraphs: [] }
  }

  // Group text items into horizontal lines by Y coordinate
  const heights = positioned.map((p) => p.height).sort((a, b) => a - b)
  const medianHeight = heights[Math.floor(heights.length / 2)] || 10
  const lineTolerance = Math.max(2.5, medianHeight * 0.45)

  const sortedByY = [...positioned].sort((a, b) => {
    if (Math.abs(b.y - a.y) > lineTolerance) return b.y - a.y
    return a.x - b.x
  })

  const rawLines: { y: number; height: number; items: typeof positioned }[] = []
  for (const item of sortedByY) {
    const lastLine = rawLines[rawLines.length - 1]
    if (lastLine && Math.abs(lastLine.y - item.y) <= lineTolerance) {
      lastLine.items.push(item)
      lastLine.height = Math.max(lastLine.height, item.height)
    } else {
      rawLines.push({ y: item.y, height: item.height, items: [item] })
    }
  }

  // Reconstruct each line left-to-right with gap-aware spacing
  const lines: ParsedLine[] = rawLines
    .map((line) => {
      const ordered = [...line.items].sort((a, b) => a.x - b.x)
      let lineText = ""
      let prevEndX: number | null = null

      for (const part of ordered) {
        const chunk = part.str
        if (!chunk) continue
        if (prevEndX !== null) {
          const gap = part.x - prevEndX
          const spaceThreshold = Math.max(1.5, part.height * 0.18)
          if (gap > spaceThreshold && !lineText.endsWith(" ") && !chunk.startsWith(" ")) {
            lineText += " "
          }
        }
        lineText += chunk
        prevEndX = part.x + part.width
      }

      const normalized = lineText.replace(/[ \t]+/g, " ").trim()
      return {
        text: normalized,
        y: line.y,
        height: line.height,
        isHeading: line.height >= medianHeight * 1.22 && normalized.length > 0 && normalized.length <= 120,
      }
    })
    .filter((l) => l.text.length > 0)

  // Group nearby lines into clean paragraphs based on vertical spacing & heading changes
  const paragraphs: { text: string; isHeading: boolean }[] = []
  let prevLine: ParsedLine | null = null

  for (const line of lines) {
    if (!prevLine) {
      paragraphs.push({ text: line.text, isHeading: line.isHeading })
      prevLine = line
      continue
    }

    const verticalGap = prevLine.y - line.y
    const isNewParagraph =
      line.isHeading ||
      prevLine.isHeading ||
      verticalGap > Math.max(prevLine.height, line.height) * 1.55 ||
      /^[•\-–—*\d]+[.)\s]/.test(line.text)

    if (isNewParagraph) {
      paragraphs.push({ text: line.text, isHeading: line.isHeading })
    } else {
      const current = paragraphs[paragraphs.length - 1]
      current.text = `${current.text}\n${line.text}`
    }
    prevLine = line
  }

  return {
    text: paragraphs.map((p) => p.text).join("\n\n"),
    paragraphs,
  }
}

export default function PdfToWordTool() {
  const [file, setFile] = useState<File | null>(null)
  const [isConverting, setIsConverting] = useState<boolean>(false)
  const [progressText, setProgressText] = useState<string>("")
  const [extractedContent, setExtractedContent] = useState<string>("")
  const [parsedPages, setParsedPages] = useState<ParsedPage[]>([])
  const [pageCount, setPageCount] = useState<number>(0)
  const [errorMessage, setErrorMessage] = useState<string>("")
  const [copied, setCopied] = useState<boolean>(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const handleFile = async (uploadedFile: File) => {
    const isPdf =
      uploadedFile.name.toLowerCase().endsWith(".pdf") || uploadedFile.type === "application/pdf"
    if (!isPdf) {
      setErrorMessage("Kripya ek valid PDF (.pdf) file hi select karein.")
      return
    }

    setFile(uploadedFile)
    setIsConverting(true)
    setProgressText("PDF load ho raha hai...")
    setExtractedContent("")
    setParsedPages([])
    setPageCount(0)
    setErrorMessage("")

    try {
      const arrayBuffer = await uploadedFile.arrayBuffer()

      // Dynamically load real PDF.js parser client-side
      const pdfjsLib: any = await import("pdfjs-dist")
      pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js"

      const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(arrayBuffer),
        useSystemFonts: true,
      })

      const pdf = await loadingTask.promise
      const totalPages = pdf.numPages
      setPageCount(totalPages)

      const pagesResult: ParsedPage[] = []
      const previewParts: string[] = []

      for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        setProgressText(`Page ${pageNum} / ${totalPages} read ho raha hai...`)
        const page = await pdf.getPage(pageNum)
        const textContent = await page.getTextContent()
        const { text, paragraphs } = extractStructuredPage(textContent.items || [])

        if (text.trim()) {
          pagesResult.push({ pageNumber: pageNum, paragraphs })
          previewParts.push(
            totalPages > 1 ? `--- Page ${pageNum} ---\n${text}` : text
          )
        }
      }

      const fullText = previewParts.join("\n\n").trim()

      if (!fullText) {
        setErrorMessage(
          "Is PDF me selectable text nahi mila. Ye scanned/image-only PDF ho sakti hai (OCR ke bina text extract nahi ho sakta)."
        )
        setExtractedContent("")
        setParsedPages([])
      } else {
        setParsedPages(pagesResult)
        setExtractedContent(fullText)
      }
    } catch (err: any) {
      console.error("PDF to word conversion error:", err)
      if (err?.name === "PasswordException") {
        setErrorMessage("Ye PDF password-protected hai. Kripya pehle password hata kar upload karein.")
      } else if (err?.name === "InvalidPDFException") {
        setErrorMessage("Ye valid PDF file nahi lag rahi ya corrupt hai. Kripya doosri PDF try karein.")
      } else {
        setErrorMessage("PDF read karne me problem aayi. Kripya doosri PDF file try karein.")
      }
      setExtractedContent("")
      setParsedPages([])
    } finally {
      setIsConverting(false)
      setProgressText("")
    }
  }

  // Export structured Word-compatible .doc (UTF-8 + headings + page breaks + escaped HTML)
  const handleDownloadWord = () => {
    if (!extractedContent.trim()) return

    const baseTitle = file ? file.name.replace(/\.pdf$/i, "") : "Converted Document"

    // Build body from edited textarea (if user edited preview, respect edits)
    const originalPreview = parsedPages
      .map((p) =>
        pageCount > 1
          ? `--- Page ${p.pageNumber} ---\n${p.paragraphs.map((para) => para.text).join("\n\n")}`
          : p.paragraphs.map((para) => para.text).join("\n\n")
      )
      .join("\n\n")
      .trim()

    let bodyHtml = ""
    if (parsedPages.length > 0 && extractedContent.trim() === originalPreview) {
      bodyHtml = parsedPages
        .map((page, pageIdx) => {
          const pageContent = page.paragraphs
            .map((para) => {
              const safe = escapeHtml(para.text).replace(/\n/g, "<br/>")
              return para.isHeading ? `<h2>${safe}</h2>` : `<p>${safe}</p>`
            })
            .join("\n")

          const breakStyle = pageIdx > 0 ? ' style="page-break-before: always;"' : ""
          return `<div class="page"${breakStyle}>\n${pageContent}\n</div>`
        })
        .join("\n")
    } else {
      bodyHtml = extractedContent
        .split(/\n{2,}/)
        .map((block) => block.trim())
        .filter(Boolean)
        .map((block) => {
          if (/^---\s*Page\s+\d+\s*---$/i.test(block)) {
            return `<div style="page-break-before: always;"></div>`
          }
          const pageMatch = block.match(/^---\s*Page\s+(\d+)\s*---\n([\s\S]+)$/i)
          if (pageMatch) {
            const pageNum = Number(pageMatch[1])
            const safe = escapeHtml(pageMatch[2]).replace(/\n/g, "<br/>")
            return `<div${pageNum > 1 ? ' style="page-break-before: always;"' : ""}><p>${safe}</p></div>`
          }
          return `<p>${escapeHtml(block).replace(/\n/g, "<br/>")}</p>`
        })
        .join("\n")
    }

    const htmlContent = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(baseTitle)}</title>
  <!--[if gte mso 9]>
  <xml>
    <w:WordDocument>
      <w:View>Print</w:View>
      <w:Zoom>100</w:Zoom>
    </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    @page { size: A4; margin: 0.8in; }
    body { font-family: Calibri, "Noto Sans Devanagari", Arial, sans-serif; font-size: 11pt; line-height: 1.5; color: #1c1917; }
    h1 { color: #065f46; font-size: 17pt; border-bottom: 1.5pt solid #d6d0c4; padding-bottom: 6pt; margin-bottom: 12pt; }
    h2 { color: #065f46; font-size: 13pt; margin-top: 14pt; margin-bottom: 6pt; font-weight: bold; }
    p { margin-top: 0; margin-bottom: 8pt; }
    .footer { font-size: 8.5pt; color: #78716c; margin-top: 20pt; border-top: 0.75pt solid #e6e1d6; padding-top: 6pt; }
  </style>
</head>
<body>
  ${bodyHtml}
  <div class="footer">Converted with Sarkari Spark PDF to Word Tool</div>
</body>
</html>`

    const blob = new Blob(["\ufeff", htmlContent], {
      type: "application/msword;charset=utf-8",
    })

    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${baseTitle}.doc`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const handleCopy = () => {
    if (!extractedContent) return
    navigator.clipboard.writeText(extractedContent)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const wordCount = extractedContent.trim()
    ? extractedContent.trim().split(/\s+/).length
    : 0

  return (
    <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xl overflow-hidden p-6 md:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-stone-100 dark:border-stone-800 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-400 text-xs font-bold mb-2">
            <FileType className="w-3.5 h-3.5" />
            Real PDF.js Text Extraction
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight">
            PDF to Word (.DOC) Converter
          </h2>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
            Compressed PDFs se clean Unicode text (English &amp; Hindi), headings aur page breaks ke saath editable Word (.doc) file banayein.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800">
            <ShieldCheck className="w-4 h-4" /> 100% Private Browser Process
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Upload */}
        <div className="lg:col-span-5 space-y-6">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-emerald-200 dark:border-emerald-900/60 hover:border-emerald-600 dark:hover:border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/20 rounded-2xl p-8 text-center cursor-pointer transition-all group"
          >
            <input
              ref={fileInputRef}
              id="pdf-to-word-input"
              name="pdfFile"
              aria-label="Upload PDF file to convert to Word"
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
              <Upload className="w-7 h-7" />
            </div>
            <p className="text-base font-extrabold text-stone-900 dark:text-white break-all">
              {file ? file.name : "PDF Document Yahan Choose Karein"}
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Click karke text-based PDF select karein (.pdf)
            </p>
          </div>

          {errorMessage && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <p className="leading-relaxed font-medium">{errorMessage}</p>
            </div>
          )}

          {pageCount > 0 && extractedContent && (
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/50">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                  <BookOpen className="w-3 h-3" /> Pages
                </p>
                <p className="text-xl font-black text-stone-900 dark:text-white mt-0.5 tabular-nums">
                  {pageCount}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700">
                <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Words Extracted
                </p>
                <p className="text-xl font-black text-stone-900 dark:text-white mt-0.5 tabular-nums">
                  {wordCount.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-800 space-y-2 text-xs text-stone-600 dark:text-stone-400">
            <p className="font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              Features &amp; Note:
            </p>
            <ul className="list-disc pl-4 space-y-1">
              <li>Decompresses FlateDecode &amp; Unicode PDF streams accurately</li>
              <li>Preserves headings, paragraphs &amp; page breaks in MS Word (`.doc`)</li>
              <li>Works for text-based PDFs (scanned/image-only PDFs require OCR)</li>
              <li>Zero server uploads — processing stays 100% on your device</li>
            </ul>
          </div>
        </div>

        {/* Right Column: Extracted Content & Download */}
        <div className="lg:col-span-7 flex flex-col justify-between p-6 rounded-3xl bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800">
          <div>
            <div className="flex items-center justify-between mb-3">
              <label
                htmlFor="pdf-extracted-preview"
                className="text-xs font-bold uppercase tracking-wider text-stone-500"
              >
                Word Document Content Preview (Editable)
              </label>
              {extractedContent && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 dark:text-emerald-400 hover:underline"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied!" : "Copy Text"}
                </button>
              )}
            </div>

            {isConverting ? (
              <div className="py-16 text-center text-stone-400 space-y-3">
                <RefreshCw className="w-8 h-8 mx-auto animate-spin text-emerald-800" />
                <p className="text-xs font-bold">
                  {progressText || "PDF convert ho raha hai... Kripya thoda intezar karein..."}
                </p>
              </div>
            ) : extractedContent ? (
              <textarea
                id="pdf-extracted-preview"
                name="extractedContent"
                value={extractedContent}
                onChange={(e) => setExtractedContent(e.target.value)}
                rows={12}
                className="w-full p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-xs font-medium text-stone-800 dark:text-stone-200 leading-relaxed outline-none focus:ring-2 focus:ring-emerald-600"
              />
            ) : (
              <div className="py-16 text-center text-stone-400">
                <FileText className="w-12 h-12 mx-auto mb-2 opacity-40" />
                <p className="text-xs font-medium">
                  PDF file upload karein — clean extracted text preview yahan dikhega
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleDownloadWord}
              disabled={!extractedContent || isConverting}
              className="flex-1 py-3.5 px-6 rounded-2xl bg-emerald-800 hover:bg-emerald-900 text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <Download className="w-4 h-4" />
              Download as Word (.DOC)
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
