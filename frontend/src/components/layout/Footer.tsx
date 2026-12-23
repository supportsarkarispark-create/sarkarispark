"use client"

import Link from "next/link"
import { useQuery } from "react-query"
import { settingsAPI, examCategoryAPI } from "@/lib/api"
import { GraduationCap, Sparkles, Mail, Phone, MapPin, Facebook, Instagram, Youtube } from "lucide-react"

export default function Footer() {
  const currentYear = new Date().getFullYear()
  const { data: settingsData } = useQuery(["settings"], () => settingsAPI.getSettings())
  const { data: categoriesData } = useQuery(["exam-categories"], () => examCategoryAPI.getCategories())
  
  const instagramUrl = settingsData?.data?.settings?.contactInfo?.instagram || "https://www.instagram.com/sarkari_spark?stkn=MWZmN3FpYnkxOHJyeQ=="
  const youtubeUrl = settingsData?.data?.settings?.contactInfo?.youtube || "https://youtube.com/@sarkarispark-2026?si=TW7tpWlBpqBLLFQM"
  const facebookUrl = settingsData?.data?.settings?.contactInfo?.facebook || ""

  const contactInfo = {
    email: settingsData?.data?.settings?.contactInfo?.email || "support@sarkarispark.com",
    phone: settingsData?.data?.settings?.contactInfo?.phone || "+91 98765 43210",
    address: settingsData?.data?.settings?.contactInfo?.address || "New Delhi, India",
    facebook: facebookUrl,
    instagram: instagramUrl,
    youtube: youtubeUrl,
  }

  // Filter categories that should show in footer
  const footerCategories = categoriesData?.data?.categories?.filter((cat: any) => cat.showInFooter) || []

  const footerLinks = {
    exams: footerCategories.length > 0 
      ? footerCategories.map((cat: any) => ({
          label: cat.name,
          href: `/exams?categoryId=${cat.id}`
        }))
      : [
          { label: "SSC Exams", href: "/exams?category=SSC" },
          { label: "Banking Exams", href: "/exams?category=Banking" },
          { label: "Railway Exams", href: "/exams?category=Railway" },
          { label: "State Exams", href: "/exams?category=State" },
        ],
    resources: [
      { label: "Mock Tests", href: "/exams" },
      { label: "Latest Jobs", href: "/latest-jobs" },
      { label: "Result", href: "/results" },
      { label: "Sarkari Kam", href: "/sarkari-kam" },
      { label: "Online Tools", href: "/tools" },
    ],
    company: [
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Disclaimer", href: "/disclaimer" },
    ],
    support: [
      { label: "Terms of Service", href: "/terms" },
      { label: "Refund Policy", href: "/refund-policy" },
      { label: "Feedback", href: "/feedback" },
    ],
  }

  const socialLinks = [
    { icon: Instagram, href: instagramUrl, label: "Instagram", color: "hover:text-pink-600" },
    { icon: Youtube, href: youtubeUrl, label: "YouTube", color: "hover:text-red-600" },
    ...(facebookUrl ? [{ icon: Facebook, href: facebookUrl, label: "Facebook", color: "hover:text-blue-600" }] : []),
  ]

  return (
    <footer className="border-t border-[#E6E1D6] dark:border-[#24322C] bg-[#F4F0E8] dark:bg-[#0B100E] pb-20 md:pb-0">
      <div className="container mx-auto px-4 pt-12 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5 mb-4 group">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#065F46] shadow-sm">
                <GraduationCap className="h-5 w-5 text-white" />
                <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#F59E0B] text-[#1C1917] font-black">
                  <Sparkles className="h-2 w-2 text-[#1C1917] fill-[#1C1917]" />
                </span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1 leading-none">
                  <span className="text-xl font-black tracking-tight text-[#1C1917] dark:text-stone-50">
                    Sarkari
                  </span>
                  <span className="text-xl font-black tracking-tight text-[#B45309] dark:text-amber-400">
                    Spark
                  </span>
                </div>
                <span className="text-[9px] font-bold text-[#065F46] dark:text-emerald-400 uppercase tracking-widest mt-0.5">
                  Govt Exam Portal
                </span>
              </div>
            </Link>
            <p className="text-[#57534E] dark:text-stone-400 text-sm mb-6 max-w-xs">
              Your trusted companion for government exam preparation. We help thousands of aspirants achieve their dreams.
            </p>
            <div className="space-y-2 text-sm">
              {contactInfo.email && (
                <div className="flex items-center space-x-2 text-[#57534E] dark:text-stone-400">
                  <Mail className="h-4 w-4 text-[#065F46] dark:text-emerald-400" />
                  <span>{contactInfo.email}</span>
                </div>
              )}
              {contactInfo.phone && (
                <div className="flex items-center space-x-2 text-[#57534E] dark:text-stone-400">
                  <Phone className="h-4 w-4 text-[#065F46] dark:text-emerald-400" />
                  <span>{contactInfo.phone}</span>
                </div>
              )}
              {contactInfo.address && (
                <div className="flex items-center space-x-2 text-[#57534E] dark:text-stone-400">
                  <MapPin className="h-4 w-4 text-[#065F46] dark:text-emerald-400" />
                  <span>{contactInfo.address}</span>
                </div>
              )}
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-bold text-[#1C1917] dark:text-stone-100 mb-4">Exams</h3>
            <ul className="space-y-2">
              {footerLinks.exams.map((link: any, index: number) => (
                <li key={`exams-${index}-${link.href}`}>
                  <Link href={link.href} className="text-sm text-[#57534E] dark:text-stone-400 hover:text-[#065F46] dark:hover:text-emerald-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-[#1C1917] dark:text-stone-100 mb-4">Resources</h3>
            <ul className="space-y-2">
              {footerLinks.resources.map((link, index) => (
                <li key={`resources-${index}-${link.href}`}>
                  <Link href={link.href} className="text-sm text-[#57534E] dark:text-stone-400 hover:text-[#065F46] dark:hover:text-emerald-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-[#1C1917] dark:text-stone-100 mb-4">Company</h3>
            <ul className="space-y-2">
              {footerLinks.company.map((link, index) => (
                <li key={`company-${index}-${link.href}`}>
                  <Link href={link.href} className="text-sm text-[#57534E] dark:text-stone-400 hover:text-[#065F46] dark:hover:text-emerald-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-[#1C1917] dark:text-stone-100 mb-4">Support</h3>
            <ul className="space-y-2">
              {footerLinks.support.map((link, index) => (
                <li key={`support-${index}-${link.href}`}>
                  <Link href={link.href} className="text-sm text-[#57534E] dark:text-stone-400 hover:text-[#065F46] dark:hover:text-emerald-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-[#E6E1D6] dark:border-[#24322C] mt-10 pt-6 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p className="text-sm text-[#78716C] dark:text-stone-400">
            &copy; {currentYear} Sarkari Spark. All rights reserved.
          </p>
          <div className="flex items-center space-x-4">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`text-muted-foreground ${social.color} transition-colors`}
                aria-label={social.label}
              >
                <social.icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
