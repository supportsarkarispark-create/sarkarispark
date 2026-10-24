"use client"

import React, { useState, useRef } from "react"
import {
  Upload,
  Download,
  Image as ImageIcon,
  FileText,
  Trash2,
  Plus,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  Layers,
} from "lucide-react"
import jsPDF from "jspdf"

interface ImageItem {
  id: string
  file: File
  previewUrl: string
}

export default function ImageToPdfTool() {
  const [images, setImages] = useState<ImageItem[]>([])
  const [pageSize, setPageSize] = useState<"a4" | "fit">("a4")
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait")
  const [isGenerating, setIsGenerating] = useState<boolean>(false)
  const [generatedPdfUrl, setGeneratedPdfUrl] = useState<string>("")
  const [generatedPdfBlob, setGeneratedPdfBlob] = useState<Blob | null>(null)

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const handleAddFiles = (fileList: FileList | null) => {
    if (!fileList) return
    const newItems: ImageItem[] = []

    Array.from(fileList).forEach((file) => {
      if (file.type.startsWith("image/")) {
        newItems.push({
          id: Math.random().toString(36).substring(7),
          file,
          previewUrl: URL.createObjectURL(file),
        })
      }
    })

    setImages((prev) => [...prev, ...newItems])
    setGeneratedPdfUrl("")
  }

  const handleRemoveImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id))
    setGeneratedPdfUrl("")
  }

  const handleConvertToPdf = async () => {
    if (images.length === 0) return
    setIsGenerating(true)

    try {
      const pdf = new jsPDF({
        orientation: orientation === "portrait" ? "p" : "l",
        unit: "mm",
        format: pageSize === "a4" ? "a4" : "a4",
      })

      for (let i = 0; i < images.length; i++) {
        if (i > 0) {
          pdf.addPage(pageSize === "a4" ? "a4" : "a4", orientation === "portrait" ? "p" : "l")
        }

        const imgData = images[i].previewUrl

        // Load image to compute exact aspect ratio
        await new Promise<void>((resolve) => {
          const img = new Image()
          img.onload = () => {
            const pageWidth = pdf.internal.pageSize.getWidth()
            const pageHeight = pdf.internal.pageSize.getHeight()

            const margin = 10
            const maxW = pageWidth - margin * 2
            const maxH = pageHeight - margin * 2

            const imgRatio = img.width / img.height
            let renderW = maxW
            let renderH = maxW / imgRatio

            if (renderH > maxH) {
              renderH = maxH
              renderW = maxH * imgRatio
            }

            const x = (pageWidth - renderW) / 2
            const y = (pageHeight - renderH) / 2

            pdf.addImage(imgData, "JPEG", x, y, renderW, renderH, undefined, "FAST")
            resolve()
          }
          img.src = imgData
        })
      }

      const pdfBlob = pdf.output("blob")
      const blobUrl = URL.createObjectURL(pdfBlob)
      setGeneratedPdfBlob(pdfBlob)
      setGeneratedPdfUrl(blobUrl)
    } catch (err) {
      console.error("PDF generation failed:", err)
      alert("PDF generate karte samay koi error aayi.")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownload = () => {
    if (!generatedPdfUrl) return
    const a = document.createElement("a")
    a.href = generatedPdfUrl
    a.download = `sarkari-documents-${Date.now()}.pdf`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden p-6 md:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-slate-100 dark:border-slate-800 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 text-blue-700 dark:text-blue-400 text-xs font-bold mb-2">
            <Layers className="w-3.5 h-3.5" />
            Combine Photos & Certificates
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            JPG / PNG to PDF Maker
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Apni marksheets, caste certificate, aadhar card ya photos ko ek single PDF document me convert karein.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800">
            <ShieldCheck className="w-4 h-4" /> 100% Client-Side Safe
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Upload and List */}
        <div className="lg:col-span-7 space-y-6">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-blue-200 dark:border-blue-900/60 hover:border-blue-500 dark:hover:border-blue-500 bg-blue-50/20 dark:bg-blue-950/20 rounded-2xl p-6 text-center cursor-pointer transition-all group"
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/jpg"
              className="hidden"
              onChange={(e) => handleAddFiles(e.target.files)}
            />
            <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/30 group-hover:scale-110 transition-transform">
              <Plus className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Photos & Documents Add Karein (Multiple Files Allowed)
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Select multiple JPG, PNG files to merge into 1 PDF
            </p>
          </div>

          {/* Uploaded Images List */}
          {images.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Uploaded Pages ({images.length} Pages)
                </span>
                <button
                  type="button"
                  onClick={() => setImages([])}
                  className="text-xs text-rose-500 hover:text-rose-700 font-bold"
                >
                  Clear All
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {images.map((item, idx) => (
                  <div
                    key={item.id}
                    className="relative group rounded-xl border border-slate-200 dark:border-slate-800 p-2 bg-slate-50 dark:bg-slate-950 flex flex-col items-center"
                  >
                    <div className="w-full h-24 rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-900 flex items-center justify-center">
                      <img src={item.previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 mt-1 truncate max-w-full">
                      Page {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(item.id)}
                      className="absolute top-1 right-1 p-1 rounded-full bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Settings: Orientation & Page Size */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Page Orientation
              </label>
              <select
                value={orientation}
                onChange={(e) => setOrientation(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs font-bold"
              >
                <option value="portrait">Portrait (Seedha / Normal)</option>
                <option value="landscape">Landscape (Chaudha / Horizontal)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Paper Size
              </label>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs font-bold"
              >
                <option value="a4">Standard A4 Size (Best for Print)</option>
                <option value="fit">Fit to Image</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConvertToPdf}
            disabled={images.length === 0 || isGenerating}
            className="w-full py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Generating Multi-Page PDF...
              </>
            ) : (
              <>
                <FileText className="w-5 h-5" />
                Convert {images.length} Images to Single PDF
              </>
            )}
          </button>
        </div>

        {/* Right: Output Card */}
        <div className="lg:col-span-5 flex flex-col justify-between p-6 rounded-3xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-4">
              Generated PDF
            </span>

            {generatedPdfUrl ? (
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-center">
                  <div className="w-12 h-12 mx-auto mb-2 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-extrabold text-blue-950 dark:text-blue-200">
                    PDF Document Ready!
                  </h4>
                  <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                    Total {images.length} pages included in a single clean PDF.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Total File Size</span>
                  <span className="font-extrabold text-slate-800 dark:text-white text-base">
                    {generatedPdfBlob ? (generatedPdfBlob.size / 1024).toFixed(1) : 0} KB
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400">
                <FileText className="w-12 h-12 mx-auto mb-2 opacity-40" />
                <p className="text-xs font-medium">Photos add karein aur "Convert to Single PDF" click karein</p>
              </div>
            )}
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!generatedPdfUrl}
              className="w-full py-3.5 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-extrabold text-sm shadow-md flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <Download className="w-4 h-4" />
              Download Merged PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
