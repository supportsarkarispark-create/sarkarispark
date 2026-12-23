"use client"

import Link from "next/link"
import { useState, useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import { useTheme } from "@/context/ThemeContext"
import { Button } from "@/components/ui/Button"
import {
  BookOpen,
  GraduationCap,
  Menu,
  X,
  Sun,
  Moon,
  User,
  LogIn,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  Award,
  CreditCard,
  Home,
  Briefcase,
  FileText,
  Building2,
  Crown,
  ArrowRight,
  Sparkles,
  Wrench,
} from "lucide-react"
import { getImageUrl } from "@/lib/api"

export default function Navbar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false)
      }
    }

    if (isProfileOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    } else {
      document.removeEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isProfileOpen])

  const navLinks = [
    { href: "/", label: "Home", icon: Home },
    { href: "/exams", label: "Exams", icon: BookOpen },
    { href: "/latest-jobs", label: "Latest Jobs", icon: Briefcase },
    { href: "/results", label: "Results", icon: Award },
    { href: "/sarkari-kam", label: "Sarkari Kam", icon: Building2 },
    { href: "/tools", label: "Tools", icon: Wrench },
  ]

  return (
    <>
      <nav className="sticky top-0 z-40 w-full border-b border-[#E6E1D6] dark:border-[#24322C] bg-[#FAF8F4]/95 dark:bg-[#0E1412]/95 backdrop-blur-md shadow-xs">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group transition-transform active:scale-95">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#065F46] shadow-sm group-hover:bg-[#064E3B] transition-colors">
              <GraduationCap className="h-5 w-5 text-white" />
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#F59E0B] text-[#1C1917] font-black shadow-xs">
                <Sparkles className="h-2 w-2 text-[#1C1917] fill-[#1C1917]" />
              </span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1 leading-none">
                <span className="text-lg sm:text-xl font-black tracking-tight text-[#1C1917] dark:text-stone-50">
                  Sarkari
                </span>
                <span className="text-lg sm:text-xl font-black tracking-tight text-[#B45309] dark:text-amber-400">
                  Spark
                </span>
              </div>
              <span className="text-[9px] font-bold text-[#065F46] dark:text-emerald-400 uppercase tracking-widest mt-0.5 hidden xs:block">
                Govt Exam Portal
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-0.5 lg:gap-1 bg-white dark:bg-[#141C19] p-1 rounded-full border border-[#E6E1D6] dark:border-[#24322C] shadow-xs">
            {navLinks.map((link, index) => {
              const isActive = pathname === link.href
              return (
                <Link
                  key={`desktop-nav-${index}-${link.href}`}
                  href={link.href}
                  className={`relative flex items-center gap-1.5 text-xs font-semibold px-2.5 py-2 lg:px-3.5 lg:py-2 rounded-full transition-all duration-200 shrink-0 ${isActive
                      ? "bg-[#065F46] text-white shadow-sm"
                      : "text-[#57534E] dark:text-stone-300 hover:text-[#065F46] dark:hover:text-emerald-400 hover:bg-[#ECFDF5] dark:hover:bg-[#064E3B]/30"
                    }`}
                >
                  <link.icon className="h-3.5 w-3.5" />
                  <span>{link.label}</span>
                </Link>
              )
            })}
          </div>

          {/* Right side actions */}
          <div className="flex items-center space-x-4">
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="flex"
            >
              {mounted ? (
                resolvedTheme === "dark" ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )
              ) : (
                <div className="h-5 w-5" />
              )}
            </Button>

            {user ? (
              <div className="relative" ref={profileRef}>
                <Button
                  variant="ghost"
                  className="hidden md:flex items-center space-x-2"
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                >
                  {user.avatar ? (
                    <img
                      src={getImageUrl(user.avatar)}
                      alt={user.name}
                      className="h-8 w-8 rounded-full object-cover border"
                    />
                  ) : (
                    <User className="h-5 w-5" />
                  )}
                  <span className="max-w-[100px] truncate">{user.name}</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>

                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-md border bg-popover shadow-lg">
                    <div className="p-2">
                      <Link href="/profile">
                        <Button variant="ghost" className="w-full justify-start">
                          <User className="mr-2 h-4 w-4" />
                          Profile
                        </Button>
                      </Link>
                      <Link href="/dashboard">
                        <Button variant="ghost" className="w-full justify-start">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          Dashboard
                        </Button>
                      </Link>
                      {(user.role === "admin" || user.role === "superadmin") && (
                        <Link href="/admin">
                          <Button variant="ghost" className="w-full justify-start">
                            <LayoutDashboard className="mr-2 h-4 w-4" />
                            Admin Panel
                          </Button>
                        </Link>
                      )}
                      <Link href="/payment">
                        <Button variant="ghost" className="w-full justify-start">
                          {user.subscriptionType && user.subscriptionType !== "free" ? (
                            <>
                              <Crown className="mr-2 h-4 w-4 text-amber-500" />
                              <span className="text-amber-600 dark:text-amber-400 font-bold">My Subscription (Pro)</span>
                            </>
                          ) : (
                            <>
                              <CreditCard className="mr-2 h-4 w-4" />
                              Upgrade to Premium
                            </>
                          )}
                        </Button>
                      </Link>
                      <hr className="my-2" />
                      <Button
                        variant="ghost"
                        className="w-full justify-start text-destructive"
                        onClick={logout}
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link href="/login" className="md:hidden">
                  <Button
                    size="sm"
                    className="h-8 px-3.5 text-xs font-extrabold rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white shadow-xs"
                  >
                    Login
                  </Button>
                </Link>
                <div className="hidden md:flex items-center space-x-2">
                  <Link href="/login">
                    <Button variant="ghost" className="text-[#292524] dark:text-stone-200 hover:text-[#065F46] hover:bg-[#ECFDF5] dark:hover:bg-[#064E3B]/30">Login</Button>
                  </Link>
                  <Link href="/register">
                    <Button className="rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white font-bold">Registration</Button>
                  </Link>
                </div>
              </div>
            )}

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden rounded-xl hover:bg-muted"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle navigation menu"
            >
              {isMenuOpen ? <X className="h-6 w-6 text-foreground" /> : <Menu className="h-6 w-6 text-foreground" />}
            </Button>
          </div>
        </div>
      </div>
    </nav>

      {/* Mobile Drawer (Slide-Over Backdrop + Panel) */}
      {isMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-stone-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMenuOpen(false)}
          />

          {/* Drawer Content */}
          <div className="relative ml-auto w-full max-w-xs sm:max-w-sm h-full bg-background border-l border-border shadow-2xl flex flex-col justify-between overflow-y-auto p-5 z-10 animate-in slide-in-from-right duration-200">
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <Link
                  href="/"
                  className="flex items-center gap-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#065F46] shadow-sm">
                    <GraduationCap className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex items-center gap-1 leading-none">
                    <span className="text-base font-black tracking-tight text-[#1C1917] dark:text-stone-50">
                      Sarkari
                    </span>
                    <span className="text-base font-black tracking-tight text-[#B45309] dark:text-amber-400">
                      Spark
                    </span>
                  </div>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full h-8 w-8 text-muted-foreground hover:text-foreground"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {/* User Greeting / Quick Profile Card */}
              {user ? (
                <div className="mt-4 p-3.5 rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/30 border border-[#A7F3D0] dark:border-emerald-800/60">
                  <div className="flex items-center gap-3">
                    {user.avatar ? (
                      <img
                        src={getImageUrl(user.avatar)}
                        alt={user.name}
                        className="h-10 w-10 rounded-full object-cover border-2 border-[#065F46]"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-[#065F46] text-[#FEF3C7] font-bold flex items-center justify-center text-sm shadow-sm">
                        {user.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-sm text-foreground truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-[#A7F3D0]/70 dark:border-emerald-800/50 flex items-center gap-2">
                    <Link
                      href="/dashboard"
                      className="flex-1 py-1.5 text-center text-xs font-semibold rounded-lg bg-[#065F46] text-white shadow-xs"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/profile"
                      className="flex-1 py-1.5 text-center text-xs font-semibold rounded-lg bg-white dark:bg-[#141C19] border border-[#E6E1D6] dark:border-[#24322C] text-foreground hover:bg-muted/80"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Profile
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="mt-4 p-3.5 rounded-xl bg-[#F4F0E8] dark:bg-[#141C19] border border-[#E6E1D6] dark:border-[#24322C] text-center space-y-2.5">
                  <p className="text-xs font-semibold text-[#292524] dark:text-stone-200">
                    Bilingual Mock Tests, Jobs & Free Form Tools
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                      <Button variant="outline" size="sm" className="w-full text-xs font-bold rounded-lg">
                        Login
                      </Button>
                    </Link>
                    <Link href="/register" onClick={() => setIsMenuOpen(false)}>
                      <Button size="sm" className="w-full text-xs font-bold rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white shadow-xs">
                        Registration
                      </Button>
                    </Link>
                  </div>
                </div>
              )}

              {/* Navigation Links */}
              <div className="mt-5 space-y-1">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  Navigation
                </p>
                {navLinks.map((link, index) => {
                  const isActive = pathname === link.href
                  return (
                    <Link
                      key={`mobile-nav-${index}-${link.href}`}
                      href={link.href}
                      className={`flex items-center space-x-3 py-2.5 px-3.5 rounded-xl text-sm font-semibold transition-all ${isActive
                          ? "bg-[#065F46] text-white shadow-sm"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
                        }`}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <link.icon className="h-4 w-4 shrink-0" />
                      <span className="flex-1">{link.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-60" />
                    </Link>
                  )
                })}

                {/* Pro Pass Highlight in Drawer - Only for Logged In Users */}
                {user && (
                  <Link
                    href="/payment"
                    className="flex items-center space-x-3 py-2.5 px-3.5 rounded-xl text-sm font-bold bg-[#FFFBEB] dark:bg-[#78350F]/30 border border-[#FCD34D] dark:border-[#92400E] text-[#92400E] dark:text-amber-300 shadow-xs"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Crown className="h-4 w-4 text-[#D97706] shrink-0" />
                    <span className="flex-1">Get Pro Pass</span>
                    <span className="text-[10px] uppercase font-black px-1.5 py-0.5 bg-[#D97706] text-[#1C1917] rounded-md">Save 50%</span>
                  </Link>
                )}

                {/* Admin Link if authorized */}
                {user && (user.role === "admin" || user.role === "superadmin") && (
                  <Link
                    href="/admin"
                    className="flex items-center space-x-3 py-2.5 px-3.5 rounded-xl text-sm font-semibold text-muted-foreground hover:bg-muted"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <LayoutDashboard className="h-4 w-4 shrink-0" />
                    <span>Admin Panel</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="pt-4 border-t border-border mt-4 space-y-3">
              {user && (
                <Button
                  variant="ghost"
                  className="w-full justify-start text-destructive hover:bg-destructive/10 text-sm font-semibold rounded-xl"
                  onClick={() => {
                    logout()
                    setIsMenuOpen(false)
                  }}
                >
                  <LogOut className="mr-2.5 h-4 w-4" />
                  Logout
                </Button>
              )}
              <p className="text-center text-[11px] text-muted-foreground">
                © {new Date().getFullYear()} Sarkari Spark • All Rights Reserved
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Cylindrical Floating Mobile Bottom Navigation Bar (Hidden on Admin pages) */}
      {!pathname?.startsWith("/admin") && (
        <div className="md:hidden fixed bottom-3 left-3 right-3 sm:left-6 sm:right-6 z-50 max-w-md mx-auto pointer-events-none">
          <div className="pointer-events-auto bg-[#FAF8F4]/95 dark:bg-[#141C19]/95 backdrop-blur-xl border border-[#D6D0C4] dark:border-[#24322C] shadow-[0_12px_36px_rgba(28,25,23,0.16)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.5)] rounded-full px-2.5 py-1.5">
            <div className="grid grid-cols-5 items-center">
              {/* 1. Home */}
              <Link
                href="/"
                className={`flex flex-col items-center justify-center py-1 px-1 rounded-full transition-all ${
                  pathname === "/"
                    ? "text-[#065F46] dark:text-emerald-400 font-bold bg-[#ECFDF5] dark:bg-[#064E3B]/50"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Home className="h-4.5 w-4.5 mb-0.5" />
                <span className="text-[10px] leading-tight font-medium">Home</span>
              </Link>

              {/* 2. Exams */}
              <Link
                href="/exams"
                className={`flex flex-col items-center justify-center py-1 px-1 rounded-full transition-all ${
                  pathname?.startsWith("/exams")
                    ? "text-[#065F46] dark:text-emerald-400 font-bold bg-[#ECFDF5] dark:bg-[#064E3B]/50"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <BookOpen className="h-4.5 w-4.5 mb-0.5" />
                <span className="text-[10px] leading-tight font-medium">Exams</span>
              </Link>

              {/* 3. Center Highlight: Pro Pass */}
              <Link
                href="/payment"
                className="flex flex-col items-center justify-center py-0.5 -mt-3.5 group"
              >
                <div className="w-11 h-11 rounded-full bg-[#D97706] text-[#1C1917] flex items-center justify-center shadow-lg shadow-amber-700/30 border-2 border-[#FAF8F4] dark:border-[#0E1412] group-hover:scale-105 transition-transform">
                  <Crown className="h-5 w-5 fill-[#1C1917]" />
                </div>
                <span className="text-[9px] font-black text-[#92400E] dark:text-amber-400 mt-0.5 uppercase tracking-wide">
                  Pro
                </span>
              </Link>

              {/* 4. Jobs */}
              <Link
                href="/latest-jobs"
                className={`flex flex-col items-center justify-center py-1 px-1 rounded-full transition-all ${
                  pathname?.startsWith("/latest-jobs")
                    ? "text-[#065F46] dark:text-emerald-400 font-bold bg-[#ECFDF5] dark:bg-[#064E3B]/50"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Briefcase className="h-4.5 w-4.5 mb-0.5" />
                <span className="text-[10px] leading-tight font-medium">Jobs</span>
              </Link>

              {/* 5. Account / Login */}
              <Link
                href="/account"
                className={`flex flex-col items-center justify-center py-1 px-1 rounded-full transition-all ${
                  pathname === "/account"
                    ? "text-[#065F46] dark:text-emerald-400 font-bold bg-[#ECFDF5] dark:bg-[#064E3B]/50"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {user?.avatar ? (
                  <img
                    src={getImageUrl(user.avatar)}
                    alt="User"
                    className="h-4.5 w-4.5 rounded-full object-cover border mb-0.5"
                  />
                ) : user ? (
                  <User className="h-4.5 w-4.5 mb-0.5" />
                ) : (
                  <LogIn className="h-4.5 w-4.5 mb-0.5" />
                )}
                <span className="text-[10px] leading-tight font-medium">
                  {user ? "Account" : "Login"}
                </span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
