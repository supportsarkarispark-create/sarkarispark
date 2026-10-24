import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Sarkari Utility Tools - Photo Resizer, PDF Compressor & Age Calculator",
  description:
    "Free online student tools for government exam form filling: Sarkari Photo & Signature Resizer (20KB-50KB), PDF Size Reducer, PDF to Word Converter, Image to PDF Maker & Age Calculator.",
  keywords: [
    "sarkari photo resizer",
    "signature compressor 20kb",
    "ssc photo date maker",
    "pdf size reducer online",
    "pdf to word converter",
    "image to pdf sarkari",
    "govt job age calculator",
    "up police photo resizer",
  ],
}

export default function ToolsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
