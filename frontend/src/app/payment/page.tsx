"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import { paymentsAPI, couponsAPI } from "@/lib/api"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"
import { toast } from "react-hot-toast"
import {
  ShieldCheck,
  CheckCircle2,
  Tag,
  X,
  Loader2,
  Sparkles,
  ArrowRight,
  BookOpen,
  Layers,
  Crown,
  Lock,
  Search,
  Gift,
  Clock,
  Calendar,
  Zap,
  Check,
  RefreshCw,
  AlertCircle,
  ExternalLink,
} from "lucide-react"

declare global {
  interface Window {
    Razorpay: any
  }
}

export default function PaymentPage() {
  const { user, loginWithToken } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [loading, setLoading] = useState(false)
  const [plans, setPlans] = useState<any>(null)
  const [selectedPlanType, setSelectedPlanType] = useState<"allExams" | "singleExam" | "customSelection">("allExams")
  const [selectedDuration, setSelectedDuration] = useState<"monthly" | "sixMonths" | "yearly">("yearly")
  const [selectedExams, setSelectedExams] = useState<string[]>([])
  const [examSearch, setExamSearch] = useState("")
  const [couponCode, setCouponCode] = useState("")
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null)
  const [discountAmount, setDiscountAmount] = useState(0)
  const [validatingCoupon, setValidatingCoupon] = useState(false)
  const [publicCoupons, setPublicCoupons] = useState<any[]>([])
  const [exams, setExams] = useState<any[]>([])
  const [pendingUser, setPendingUser] = useState<any>(null)
  const [subscription, setSubscription] = useState<any>(null)
  const [loadingSubscription, setLoadingSubscription] = useState(true)
  const [showRenewOptions, setShowRenewOptions] = useState(false)

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("pendingPaymentUser")
      if (stored) {
        try {
          setPendingUser(JSON.parse(stored))
        } catch (_) {}
      }
    }
    loadPricingAndExams()
    checkSubscription()
  }, [user])

  const checkSubscription = async () => {
    try {
      setLoadingSubscription(true)
      const token = typeof window !== "undefined" ? (localStorage.getItem("token") || localStorage.getItem("paymentToken")) : null
      if (!token) {
        setSubscription(null)
        setLoadingSubscription(false)
        return
      }
      const res = await paymentsAPI.getSubscriptionStatus()
      if (res.data?.success && res.data?.subscription) {
        setSubscription(res.data.subscription)
      }
    } catch (err) {
      console.error("Failed to check subscription status:", err)
    } finally {
      setLoadingSubscription(false)
    }
  }

  const loadPricingAndExams = async () => {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
      const [settingsRes, examsRes, couponsRes] = await Promise.all([
        fetch(`${baseUrl}/settings`),
        fetch(`${baseUrl}/exams`),
        fetch(`${baseUrl}/coupons/public`).catch(() => null),
      ])

      const settingsData = await settingsRes.json()
      const examsData = await examsRes.json()
      if (couponsRes && couponsRes.ok) {
        const couponsData = await couponsRes.json().catch(() => null)
        if (couponsData?.success && Array.isArray(couponsData.coupons)) {
          setPublicCoupons(couponsData.coupons)
        }
      }

      if (settingsData.success && settingsData.settings?.subscriptionPricing) {
        const pricing = settingsData.settings.subscriptionPricing
        setPlans(pricing)

        // Find active plan categories
        const activeCategories = ["allExams", "singleExam", "customSelection"].filter((cat) => {
          const p = pricing[cat]
          return p && (p.monthly?.isActive === true || p.sixMonths?.isActive === true || p.yearly?.isActive === true)
        })

        if (activeCategories.length > 0) {
          const defaultCat = (activeCategories.includes(selectedPlanType) ? selectedPlanType : activeCategories[0]) as any
          setSelectedPlanType(defaultCat)

          const activeDurs = ["monthly", "sixMonths", "yearly"].filter(
            (d) => pricing[defaultCat]?.[d]?.isActive === true
          )
          if (activeDurs.length > 0) {
            setSelectedDuration((activeDurs.includes(selectedDuration) ? selectedDuration : activeDurs[0]) as any)
          }
        }
      } else {
        // Safe default fallback
        setPlans({
          singleExam: {
            monthly: { price: 99, discountPrice: null, isActive: true },
            sixMonths: { price: 249, discountPrice: null, isActive: true },
            yearly: { price: 399, discountPrice: null, isActive: true },
          },
          customSelection: {
            monthly: { pricePerExam: 79, minExams: 2, maxExams: 10, discountPrice: null, isActive: true },
            sixMonths: { pricePerExam: 199, minExams: 2, maxExams: 10, discountPrice: null, isActive: true },
            yearly: { pricePerExam: 349, minExams: 2, maxExams: 10, discountPrice: null, isActive: true },
          },
          allExams: {
            monthly: { price: 299, discountPrice: null, isActive: true },
            sixMonths: { price: 799, discountPrice: null, isActive: true },
            yearly: { price: 1499, discountPrice: null, isActive: true },
          },
        })
      }

      if (examsData.success && examsData.exams) {
        setExams(examsData.exams)
      }
    } catch (error) {
      console.error("Failed to load settings:", error)
    }
  }

  const handleSelectPlanType = (type: "allExams" | "singleExam" | "customSelection") => {
    setSelectedPlanType(type)
    if (type === "allExams") setSelectedExams([])

    // Auto-select first active duration for this plan
    const activeDurs = ["monthly", "sixMonths", "yearly"].filter(
      (d) => plans?.[type]?.[d]?.isActive === true
    )
    if (activeDurs.length > 0 && !activeDurs.includes(selectedDuration)) {
      setSelectedDuration(activeDurs[0] as any)
    }
  }

  // Calculate Pricing Details (Original MRP, Final Offer Price, Plan Savings)
  const getPricingDetails = () => {
    if (!plans) {
      return { regularTotal: 0, offerTotal: 0, planSavings: 0, hasPlanDiscount: false, discountPercent: 0 }
    }
    const durPricing = plans?.[selectedPlanType]?.[selectedDuration]
    if (!durPricing || durPricing.isActive === false) {
      return { regularTotal: 0, offerTotal: 0, planSavings: 0, hasPlanDiscount: false, discountPercent: 0 }
    }

    if (selectedPlanType === "customSelection") {
      const examCount = Math.max(selectedExams.length, 1)
      const regularUnit = durPricing.pricePerExam || 79
      const offerUnit =
        durPricing.discountPrice && durPricing.discountPrice < regularUnit
          ? durPricing.discountPrice
          : regularUnit
      const regularTotal = regularUnit * examCount
      const offerTotal = offerUnit * examCount
      const planSavings = Math.max(0, regularTotal - offerTotal)
      const discountPercent = regularTotal > 0 ? Math.round((planSavings / regularTotal) * 100) : 0
      return { regularTotal, offerTotal, planSavings, hasPlanDiscount: planSavings > 0, discountPercent }
    }

    const regularTotal = durPricing.price || 0
    const offerTotal =
      durPricing.discountPrice && durPricing.discountPrice < regularTotal
        ? durPricing.discountPrice
        : regularTotal
    const planSavings = Math.max(0, regularTotal - offerTotal)
    const discountPercent = regularTotal > 0 ? Math.round((planSavings / regularTotal) * 100) : 0
    return { regularTotal, offerTotal, planSavings, hasPlanDiscount: planSavings > 0, discountPercent }
  }

  const { regularTotal, offerTotal, planSavings, hasPlanDiscount, discountPercent } = getPricingDetails()
  const basePrice = offerTotal
  const finalPrice = Math.max(0, basePrice - discountAmount)
  const totalSavings = planSavings + discountAmount

  const handleApplyCoupon = async (specificCode?: string) => {
    const code = (specificCode || couponCode).trim().toUpperCase()
    if (!code) {
      toast.error("Please enter a coupon code")
      return
    }

    setValidatingCoupon(true)
    try {
      const response = await couponsAPI.validateCoupon({
        code,
        amount: basePrice,
        planType: selectedPlanType,
      })

      if (response.data.valid) {
        setAppliedCoupon(response.data.coupon)
        setDiscountAmount(response.data.coupon.discountAmount)
        setCouponCode(code)
        toast.success(`Coupon applied! You saved ₹${response.data.coupon.discountAmount}`)
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Invalid coupon code")
    } finally {
      setValidatingCoupon(false)
    }
  }

  const handleRemoveCoupon = () => {
    setCouponCode("")
    setAppliedCoupon(null)
    setDiscountAmount(0)
    toast.success("Coupon removed")
  }

  // Live dynamic re-validation of applied coupon if plan, duration, or exam count changes
  useEffect(() => {
    if (appliedCoupon?.code) {
      couponsAPI.validateCoupon({
        code: appliedCoupon.code,
        amount: basePrice,
        planType: selectedPlanType,
      }).then((response) => {
        if (response.data?.valid) {
          setAppliedCoupon(response.data.coupon)
          setDiscountAmount(response.data.coupon.discountAmount)
        }
      }).catch((error) => {
        const msg = error.response?.data?.message || "Coupon is not applicable for this plan"
        setAppliedCoupon(null)
        setDiscountAmount(0)
        toast.error(`Coupon removed: ${msg}`)
      })
    }
  }, [basePrice, selectedPlanType])

  const handlePayment = async () => {
    const currentUser = user || pendingUser
    if (!currentUser) {
      router.push("/login?redirect=/payment")
      return
    }

    // Validation for Single Exam
    if (selectedPlanType === "singleExam" && selectedExams.length !== 1) {
      toast.error("Please choose 1 exam to activate this plan")
      return
    }

    // Validation for Custom Selection
    if (selectedPlanType === "customSelection") {
      const minExams = plans?.customSelection?.[selectedDuration]?.minExams || 2
      const maxExams = plans?.customSelection?.[selectedDuration]?.maxExams || 10

      if (selectedExams.length < minExams) {
        toast.error(`Please select at least ${minExams} exams`)
        return
      }
      if (selectedExams.length > maxExams) {
        toast.error(`Maximum ${maxExams} exams allowed`)
        return
      }
    }

    setLoading(true)
    try {
      const response = await paymentsAPI.createOrder({
        planType: selectedPlanType,
        duration: selectedDuration,
        selectedExams: selectedPlanType === "allExams" ? [] : selectedExams,
        couponCode: appliedCoupon?.code,
      })

      // 1. Handle 100% Free / Coupon Discount (Amount is ₹0)
      if (response.data?.isFree || response.data?.payment?.amount === 0) {
        if (response.data?.token && response.data?.user) {
          loginWithToken(response.data.token, response.data.user)
        }

        if (typeof window !== "undefined") {
          localStorage.removeItem("pendingPaymentUser")
          localStorage.removeItem("paymentToken")
        }

        toast.success(
          response.data?.message || "100% Discount applied! Your Pro subscription has been activated for FREE! 🎉",
          { duration: 5000 }
        )
        setLoading(false)
        router.push("/dashboard")
        return
      }

      // 2. Normal Paid Order via Razorpay
      const { order, payment } = response.data

      if (!order) {
        throw new Error(response.data?.message || "Payment order creation failed")
      }

      // Load Razorpay SDK
      if (!window.Razorpay) {
        const script = document.createElement("script")
        script.src = "https://checkout.razorpay.com/v1/checkout.js"
        script.async = true
        script.onload = () => {
          try {
            initiateRazorpay(order, payment, currentUser)
          } catch (err: any) {
            console.error("Razorpay initiation error:", err)
            toast.error("Failed to open Razorpay gateway")
            setLoading(false)
          }
        }
        script.onerror = () => {
          toast.error("Failed to load payment gateway")
          setLoading(false)
        }
        document.body.appendChild(script)
      } else {
        initiateRazorpay(order, payment, currentUser)
      }
    } catch (error: any) {
      console.error("Order creation failed:", error)
      toast.error(error.response?.data?.message || error.message || "Payment initiation failed")
      setLoading(false)
    }
  }

  const initiateRazorpay = (order: any, payment: any, currentUser: any) => {
    // Strictly force Live Razorpay Key
    let razorpayKey = "rzp_live_TeEhKi4wCZxUnV";
    if (order?.key && order.key.startsWith("rzp_live_")) {
      razorpayKey = order.key;
    } else if (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID.startsWith("rzp_live_")) {
      razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    }

    const options = {
      key: razorpayKey,
      amount: order.amount,
      currency: order.currency,
      name: "Sarkari Spark",
      description: payment.description || "Pro Test Series Subscription",
      order_id: order.id,
      handler: async function (response: any) {
        try {
          const verifyRes = await paymentsAPI.verifyPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          })

          if (verifyRes.data?.token && verifyRes.data?.user) {
            loginWithToken(verifyRes.data.token, verifyRes.data.user)
          }

          if (typeof window !== "undefined") {
            localStorage.removeItem("pendingPaymentUser")
            localStorage.removeItem("paymentToken")
          }

          toast.success("Payment successful! Account activate ho gaya hai. Welcome to Sarkari Spark!", { duration: 5000 })
          router.push("/dashboard")
        } catch (err: any) {
          console.error("Verification error:", err)
          toast.error(err.response?.data?.message || "Payment verification failed")
        } finally {
          setLoading(false)
        }
      },
      prefill: {
        name: currentUser?.name || "",
        email: currentUser?.email || "",
        contact: currentUser?.phone || "",
      },
      theme: {
        color: "#064e3b",
      },
      modal: {
        ondismiss: function () {
          setLoading(false)
        },
      },
    }

    const rzp = new window.Razorpay(options)
    rzp.open()
  }

  const filteredExams = exams.filter((e) =>
    e.title.toLowerCase().includes(examSearch.toLowerCase()) ||
    (e.category && e.category.toLowerCase().includes(examSearch.toLowerCase()))
  )

  const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return "Active"
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
      })
    } catch (_) {
      return "Active"
    }
  }

  if (!plans) {
    return (
      <div className="min-h-screen bg-stone-50 dark:bg-stone-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-800" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col justify-between pb-20 md:pb-0">
      <div>
        <Navbar />

        {/* Compact Checkout Header */}
        <div className="bg-gradient-to-b from-emerald-950 via-stone-900 to-stone-950 text-white py-8 border-b border-emerald-950/30">
          <div className="container mx-auto px-4 max-w-5xl text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-3">
              {subscription?.isActive ? (
                <>
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  Premium Pro Member
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  100% Secure Checkout
                </>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-2">
              {subscription?.isActive && !showRenewOptions
                ? "Aapka Pro Subscription Status"
                : "Upgrade to Sarkari Spark Pro"}
            </h1>
            <p className="text-sm text-stone-300 max-w-xl mx-auto">
              {subscription?.isActive && !showRenewOptions
                ? "Yaha aap apne active plan ki validity, baki bache din aur sabhi unlocked mock test features dekh sakte hain."
                : "Get unlimited access to real TCS-pattern mock tests, rank analytics, and complete syllabus papers."}
            </p>
          </div>
        </div>

        {/* Main Content */}
        <main className="container mx-auto px-4 max-w-5xl py-8 md:py-10">
          {subscription?.isActive && !showRenewOptions ? (
            <div className="space-y-8 max-w-4xl mx-auto">
              {/* Big Hero Card */}
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-stone-900 to-emerald-950 text-white p-6 sm:p-8 border-2 border-amber-500/30 shadow-2xl shadow-emerald-950/50">
                <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                    <div className="flex items-center gap-3.5">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-400 via-amber-500 to-amber-600 text-stone-950 flex items-center justify-center shadow-lg shadow-amber-500/30">
                        <Crown className="w-7 h-7" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-400 text-stone-950 flex items-center gap-1 shadow-sm">
                            <Sparkles className="w-3 h-3" /> Pro Active
                          </span>
                          <span className="text-xs font-medium text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verified Membership
                          </span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                          {subscription.planName || "Sarkari Spark Pro Membership"}
                        </h2>
                      </div>
                    </div>

                    <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/15 text-left sm:text-right">
                      <p className="text-[11px] uppercase tracking-wider text-emerald-200 font-bold">Plan Duration</p>
                      <p className="text-base font-extrabold text-white">{subscription.duration || "1 Month"}</p>
                    </div>
                  </div>

                  {/* Prominent Days Remaining Counter */}
                  <div className="my-6 p-5 sm:p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                          <Clock className="w-4 h-4" /> Subscription Validity
                        </p>
                        <div className="flex items-baseline gap-2 mt-1">
                          <span className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400">
                            {subscription.daysLeft}
                          </span>
                          <span className="text-xl sm:text-2xl font-bold text-white">
                            Din Baki Hain
                          </span>
                          <span className="text-xs text-stone-400 font-medium">
                            ({subscription.daysLeft} days remaining)
                          </span>
                        </div>
                      </div>

                      <div className="text-left md:text-right space-y-1">
                        <p className="text-xs text-stone-300 flex items-center md:justify-end gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                          Valid Till: <span className="font-bold text-white">
                            {subscription.expiryDate ? formatDate(subscription.expiryDate) : "Active"}
                          </span>
                        </p>
                        {subscription.startDate && (
                          <p className="text-[11px] text-stone-400">
                            Started: {formatDate(subscription.startDate)}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Visual Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden p-0.5">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-amber-500 transition-all duration-500"
                          style={{
                            width: `${Math.min(100, Math.max(5, Math.round(((subscription.daysLeft || 1) / (subscription.totalDays || 30)) * 100)))}%`
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-stone-400 font-medium px-1">
                        <span>{Math.max(0, (subscription.totalDays || 30) - (subscription.daysLeft || 0))} din use ho chuke hain</span>
                        <span className="text-amber-300 font-bold">{subscription.daysLeft} din baki</span>
                      </div>
                    </div>
                  </div>

                  {/* 4 Details Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                      <p className="text-[10px] uppercase font-bold text-stone-400">Amount Paid</p>
                      <p className="text-lg font-black text-white mt-0.5">₹{subscription.amountPaid}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                      <p className="text-[10px] uppercase font-bold text-stone-400">Payment Mode</p>
                      <p className="text-sm font-bold text-white mt-1 truncate">{subscription.paymentMethod || "Online (Razorpay)"}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                      <p className="text-[10px] uppercase font-bold text-stone-400">Order ID</p>
                      <p className="text-xs font-mono font-bold text-emerald-300 mt-1 truncate" title={subscription.orderId}>
                        {subscription.orderId ? subscription.orderId.substring(0, 16) + "..." : "Completed"}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                      <p className="text-[10px] uppercase font-bold text-stone-400">Access Status</p>
                      <p className="text-sm font-bold text-emerald-400 mt-1 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Full Pro Access
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons inside Hero */}
                  <div className="flex flex-col sm:flex-row items-center gap-3 mt-6 pt-6 border-t border-white/10">
                    <Button
                      onClick={() => router.push("/exams")}
                      className="w-full sm:flex-1 h-12 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-sm shadow-lg shadow-amber-500/20 gap-2"
                    >
                      <Zap className="w-4 h-4" />
                      Mock Tests Dena Shuru Karein
                    </Button>

                    <Button
                      onClick={() => router.push("/dashboard")}
                      variant="outline"
                      className="w-full sm:w-auto h-12 rounded-xl border-white/20 text-white hover:bg-white/10 font-bold text-sm px-6"
                    >
                      My Dashboard
                    </Button>

                    <Button
                      onClick={() => setShowRenewOptions(true)}
                      variant="ghost"
                      className="w-full sm:w-auto h-12 rounded-xl text-emerald-200 hover:text-white hover:bg-white/10 text-xs font-bold px-4 gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Plan Extend / Change Karein
                    </Button>
                  </div>
                </div>
              </div>

              {/* Accessible Exams Section if single or custom */}
              {subscription.accessibleExams && subscription.accessibleExams.length > 0 && subscription.type !== "allExams" && (
                <div className="bg-white dark:bg-stone-900 rounded-3xl p-6 border border-stone-200 dark:border-stone-800 shadow-sm">
                  <h3 className="text-lg font-bold text-stone-900 dark:text-white mb-3 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-emerald-800" />
                    Aapke Unlocked Exams:
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {subscription.accessibleExams.map((exam: any) => (
                      <div key={exam._id || exam} className="p-4 rounded-2xl border border-stone-100 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/50 flex items-center justify-between gap-3">
                        <div>
                          <p className="font-bold text-sm text-stone-900 dark:text-white">{exam.title || "Selected Exam"}</p>
                          <p className="text-xs text-stone-500 dark:text-stone-400">{exam.category || "Govt Exam"}</p>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => router.push(`/exams/${exam._id || exam}`)}
                          className="h-9 px-3 rounded-lg text-xs font-bold shrink-0"
                        >
                          Attempt Test 🚀
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Active Pro Benefits Card */}
              <div className="bg-white dark:bg-stone-900 rounded-3xl p-6 sm:p-8 border border-stone-200 dark:border-stone-800 shadow-sm">
                <h3 className="text-lg font-bold text-stone-900 dark:text-white mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  Aapke Active Pro Features:
                </h3>
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { title: "650+ Mock Tests Unlocked", desc: "SSC, Railway, Banking, UPSC mock test series ka unlimited access." },
                    { title: "TCS-Pattern Real Simulation", desc: "Asli pariksha jaisa exact interface, timer aur question navigation." },
                    { title: "All-India Rank & Analytics", desc: "Har test ke turant baad AI rank, accuracy aur percentile report." },
                    { title: "Step-by-Step Solutions", desc: "Hindi aur English dono bhashao me vishleshnatmak uttar." },
                    { title: "100% Ad-Free Experience", desc: "Bina kisi ad ya rukawat ke shanti se padhai karein." },
                    { title: "PDF Notes & Answer Keys", desc: "Revision ke liye downloadable study material aur test PDFs." },
                  ].map((feat, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-100 dark:border-stone-800">
                      <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold mb-2">
                        <Check className="w-4 h-4" />
                      </div>
                      <h4 className="font-bold text-sm text-stone-900 dark:text-white mb-1">{feat.title}</h4>
                      <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">{feat.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div>
              {subscription?.isActive && (
                <div className="mb-6 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Crown className="w-5 h-5 text-amber-500 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
                        Aapka plan abhi active hai ({subscription.daysLeft} din baki hain)
                      </p>
                      <p className="text-xs text-emerald-900 dark:text-emerald-300">
                        Aap naya plan chun kar apni validity ko aage badha sakte hain ya upgrade kar sakte hain.
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowRenewOptions(false)}
                    className="h-8 text-xs font-bold shrink-0"
                  >
                    ← Wapas Active Plan Dekhein
                  </Button>
                </div>
              )}
          {pendingUser && !user && (
            <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border-2 border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-900 dark:text-amber-200">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400">
                  <Crown className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">Account Activation Pending</span>
                    <span className="inline-block w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  </div>
                  <p className="text-sm sm:text-base font-bold text-foreground mt-0.5">
                    {pendingUser.name} <span className="font-normal text-muted-foreground text-xs sm:text-sm">({pendingUser.email})</span>
                  </p>
                </div>
              </div>
              <div className="text-xs bg-amber-500/20 text-amber-800 dark:text-amber-300 px-3 py-1.5 rounded-full font-medium">
                Payment hote hi account login ho jayega
              </div>
            </div>
          )}

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Plan Customization & Inclusions (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">

              {/* Step 1: Select Plan Category */}
              <div className="bg-white dark:bg-stone-900 rounded-2xl p-5 border border-stone-200 dark:border-stone-800 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Step 1: Choose Your Access Scope
                  </h2>
                </div>

                {(() => {
                  const availablePlanCategories = [
                    {
                      id: "allExams",
                      title: "All Exams Pass",
                      desc: "All 650+ Mock Tests",
                      badge: "Recommended",
                      icon: Crown,
                    },
                    {
                      id: "singleExam",
                      title: "Single Exam",
                      desc: "1 Target Exam",
                      badge: null,
                      icon: BookOpen,
                    },
                    {
                      id: "customSelection",
                      title: "Custom Combo",
                      desc: "Pick 2 to 10 Exams",
                      badge: null,
                      icon: Layers,
                    },
                  ].filter((item) => {
                    const planObj = plans?.[item.id]
                    if (!planObj) return false
                    return (
                      planObj.monthly?.isActive === true ||
                      planObj.sixMonths?.isActive === true ||
                      planObj.yearly?.isActive === true
                    )
                  })

                  if (availablePlanCategories.length === 0) {
                    return (
                      <div className="p-6 text-center text-stone-500">
                        <Lock className="w-8 h-8 mx-auto mb-2 text-stone-400" />
                        <p className="font-semibold text-sm">Koi bhi subscription plan active nahi hai.</p>
                      </div>
                    )
                  }

                  return (
                    <div className="grid sm:grid-cols-3 gap-3">
                      {availablePlanCategories.map((item) => {
                        const Icon = item.icon
                        const isSelected = selectedPlanType === item.id
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelectPlanType(item.id as any)}
                            className={`relative text-left p-4 rounded-xl border-2 transition-all flex flex-col justify-between ${
                              isSelected
                                ? "border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/40 shadow-sm"
                                : "border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 bg-white dark:bg-stone-900"
                            }`}
                          >
                            {item.badge && (
                              <span className="absolute -top-2.5 right-3 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                                {item.badge}
                              </span>
                            )}
                            <div className="flex items-center gap-2 mb-2">
                              <div className={`p-1.5 rounded-lg ${isSelected ? "bg-emerald-800 text-white" : "bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300"}`}>
                                <Icon className="w-4 h-4" />
                              </div>
                              <span className="font-bold text-sm text-stone-900 dark:text-white">{item.title}</span>
                            </div>
                            <p className="text-xs text-stone-500 dark:text-stone-400">{item.desc}</p>
                          </button>
                        )
                      })}
                    </div>
                  )
                })()}
              </div>

              {/* Step 2: Choose Duration */}
              <div className="bg-white dark:bg-stone-900 rounded-2xl p-5 border border-stone-200 dark:border-stone-800 shadow-sm">
                <h2 className="text-sm font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-3">
                  Step 2: Choose Duration
                </h2>

                {(() => {
                  const availableDurations = [
                    { id: "monthly", label: "1 Month", defaultBadge: null },
                    { id: "sixMonths", label: "6 Months", defaultBadge: "Save 30%" },
                    { id: "yearly", label: "1 Year", defaultBadge: "Best Value • 50% Off" },
                  ].filter((dur) => {
                    const durPricing = plans?.[selectedPlanType]?.[dur.id]
                    return durPricing?.isActive === true
                  })

                  if (availableDurations.length === 0) {
                    return (
                      <div className="p-4 text-center text-stone-500">
                        <p className="text-sm font-medium">Is plan ke liye koi duration active nahi hai.</p>
                      </div>
                    )
                  }

                  return (
                    <div className="grid grid-cols-3 gap-2 sm:gap-3">
                      {availableDurations.map((dur) => {
                        const isSelected = selectedDuration === dur.id
                        const durPricing = plans?.[selectedPlanType]?.[dur.id]
                        const regularP =
                          selectedPlanType === "customSelection"
                            ? (durPricing?.pricePerExam || 0)
                            : (durPricing?.price || 0)
                        const hasDiscount =
                          durPricing?.discountPrice && durPricing.discountPrice < regularP
                        const offerP = hasDiscount ? durPricing.discountPrice : regularP
                        const savings = regularP - offerP
                        const percentOff = regularP > 0 ? Math.round((savings / regularP) * 100) : 0
                        const badgeText = hasDiscount ? `${percentOff}% OFF` : dur.defaultBadge

                        return (
                          <button
                            key={dur.id}
                            type="button"
                            onClick={() => setSelectedDuration(dur.id as any)}
                            className={`relative text-center p-2.5 sm:p-3.5 rounded-xl border-2 transition-all ${
                              isSelected
                                ? "border-emerald-800 bg-emerald-800 text-white shadow-md ring-2 ring-emerald-300 dark:ring-emerald-900"
                                : "border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200"
                            }`}
                          >
                            {badgeText && (
                              <span
                                className={`absolute -top-2.5 left-1/2 -translate-x-1/2 text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full whitespace-nowrap shadow-sm ${
                                  isSelected
                                    ? "bg-amber-400 text-stone-950 font-extrabold"
                                    : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                                }`}
                              >
                                {badgeText}
                              </span>
                            )}
                            <div className="font-semibold text-[11px] sm:text-xs mb-1 opacity-90">{dur.label}</div>
                            
                            <div className="flex items-center justify-center gap-1 sm:gap-1.5 flex-wrap">
                              <span className="text-base sm:text-xl font-black tracking-tight">
                                ₹{offerP}
                              </span>
                              {hasDiscount && (
                                <span
                                  className={`text-[10px] sm:text-xs line-through font-normal ${
                                    isSelected ? "text-emerald-200" : "text-stone-400"
                                  }`}
                                >
                                  ₹{regularP}
                                </span>
                              )}
                              {selectedPlanType === "customSelection" && (
                                <span className="text-[10px] font-normal">/exam</span>
                              )}
                            </div>

                            {hasDiscount && (
                              <div
                                className={`text-[10px] font-semibold mt-1 ${
                                  isSelected ? "text-emerald-100" : "text-emerald-600 dark:text-emerald-400"
                                }`}
                              >
                                Save ₹{savings}{selectedPlanType === "customSelection" ? "/exam" : ""}
                              </div>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  )
                })()}
              </div>

              {/* Step 3: Exam Selector (Only if Single Exam or Custom Selection) */}
              {(selectedPlanType === "singleExam" || selectedPlanType === "customSelection") && (
                <div className="bg-white dark:bg-stone-900 rounded-2xl p-5 border border-stone-200 dark:border-stone-800 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                        {selectedPlanType === "singleExam" ? "Select Your 1 Exam" : "Select Your Exams (2 to 10)"}
                      </h2>
                      <p className="text-xs text-stone-500">
                        Selected: <strong className="text-emerald-800">{selectedExams.length}</strong> exam(s)
                      </p>
                    </div>

                    <div className="relative w-full sm:w-56">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                      <Input
                        placeholder="Search exam..."
                        value={examSearch}
                        onChange={(e) => setExamSearch(e.target.value)}
                        className="pl-8 text-xs h-8 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="max-h-56 overflow-y-auto pr-1 space-y-2 border border-stone-100 dark:border-stone-800 rounded-xl p-2 bg-stone-50/50 dark:bg-stone-950/50">
                    {filteredExams.map((exam) => {
                      const checked = selectedExams.includes(exam._id)
                      return (
                        <label
                          key={exam._id}
                          className={`flex items-center justify-between p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                            checked
                              ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100 font-medium"
                              : "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 hover:border-stone-300"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <input
                              type={selectedPlanType === "singleExam" ? "radio" : "checkbox"}
                              name="exam-select"
                              checked={checked}
                              onChange={() => {
                                if (selectedPlanType === "singleExam") {
                                  setSelectedExams([exam._id])
                                } else {
                                  if (checked) {
                                    setSelectedExams(selectedExams.filter((id) => id !== exam._id))
                                  } else {
                                    if (selectedExams.length >= 10) {
                                      toast.error("Maximum 10 exams allowed")
                                      return
                                    }
                                    setSelectedExams([...selectedExams, exam._id])
                                  }
                                }
                              }}
                              className="accent-emerald-800 rounded"
                            />
                            <span>{exam.title}</span>
                          </div>
                          {exam.category && (
                            <span className="text-[10px] text-stone-400 bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded">
                              {exam.category}
                            </span>
                          )}
                        </label>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* What You Get Highlights */}
              <div className="bg-stone-100/70 dark:bg-stone-900/50 rounded-2xl p-5 border border-stone-200/80 dark:border-stone-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300 mb-3 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  What You Get in Sarkari Spark Pro:
                </h3>
                <div className="grid sm:grid-cols-2 gap-2.5 text-xs text-stone-700 dark:text-stone-300">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Latest TCS & NTA Exam Pattern Mocks</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Real-time All-India Rank & Percentile</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Complete Bilingual Solutions (Hindi / English)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Single Active Device Instant Activation</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column: Sticky Summary & Checkout Card (5 Cols) */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              <div className="bg-white dark:bg-stone-900 rounded-2xl border-2 border-emerald-100 dark:border-emerald-900/60 shadow-lg p-6 space-y-5">
                
                {/* Header */}
                <div className="border-b border-stone-100 dark:border-stone-800 pb-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-md">
                    Order Summary
                  </span>
                  <h3 className="text-lg font-bold text-stone-900 dark:text-white mt-2">
                    {selectedPlanType === "allExams"
                      ? "All Exams Pro Pass"
                      : selectedPlanType === "singleExam"
                      ? "Single Exam Pass"
                      : "Custom Combo Pass"}
                  </h3>
                  <p className="text-xs text-stone-500">
                    Duration: <span className="font-semibold capitalize text-stone-700 dark:text-stone-300">{selectedDuration === "sixMonths" ? "6 Months" : selectedDuration}</span>
                  </p>
                </div>

                {/* Coupon Box */}
                <div className="space-y-3">
                  {!appliedCoupon ? (
                    <>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Tag className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                          <Input
                            placeholder="Enter coupon code"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault()
                                handleApplyCoupon()
                              }
                            }}
                            className="pl-8 text-xs uppercase h-9 rounded-lg font-semibold tracking-wider"
                          />
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleApplyCoupon()}
                          disabled={validatingCoupon || !couponCode.trim()}
                          className="h-9 px-3.5 text-xs font-bold text-emerald-800 border-emerald-200 hover:bg-emerald-50 dark:border-emerald-800"
                        >
                          {validatingCoupon ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Apply"}
                        </Button>
                      </div>

                      {/* Available Offers Cards */}
                      {publicCoupons.length > 0 && (
                        <div className="space-y-2 pt-1">
                          <div className="flex items-center justify-between text-[11px] font-bold text-stone-600 dark:text-stone-300">
                            <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                              <Gift className="w-3.5 h-3.5" />
                              Available Offers & Coupons:
                            </span>
                            <span className="text-[10px] text-stone-400 font-normal">Tap to apply</span>
                          </div>

                          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                            {publicCoupons.map((c: any) => {
                              const isPlanMatch = !c.applicableOn || c.applicableOn === "all" || c.applicableOn === selectedPlanType
                              const meetsMin = !c.minPurchaseAmount || basePrice >= c.minPurchaseAmount
                              const canApply = isPlanMatch && meetsMin

                              return (
                                <div
                                  key={c._id || c.code}
                                  className={`p-2.5 rounded-xl border text-xs transition-all flex items-center justify-between gap-2 ${
                                    canApply
                                      ? "bg-amber-50/70 dark:bg-amber-950/30 border-amber-200/80 dark:border-amber-900/60 hover:border-amber-400 shadow-xs"
                                      : "bg-stone-50/50 dark:bg-stone-900/30 border-stone-200/60 dark:border-stone-800/60 opacity-60"
                                  }`}
                                >
                                  <div className="space-y-0.5 flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="font-black text-xs tracking-wider text-emerald-900 dark:text-emerald-300">
                                        {c.code}
                                      </span>
                                      <span className="text-[10px] font-bold px-1.5 py-0.5 bg-amber-200/80 dark:bg-amber-900/80 text-amber-900 dark:text-amber-200 rounded-md">
                                        {c.discountType === "percentage" ? `${c.discountValue}% OFF` : `₹${c.discountValue} FLAT OFF`}
                                      </span>
                                      {!isPlanMatch && (
                                        <span className="text-[9px] text-stone-500 bg-stone-200/60 dark:bg-stone-800 px-1 rounded">
                                          {c.applicableOn === "singleExam" ? "Single Exam only" : c.applicableOn === "customSelection" ? "Custom only" : "All Exams Pro only"}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                                      {c.description || (c.minPurchaseAmount > 0 ? `Min order ₹${c.minPurchaseAmount}` : "Valid on checkout")}
                                    </p>
                                  </div>

                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    disabled={!canApply || validatingCoupon}
                                    onClick={() => handleApplyCoupon(c.code)}
                                    className="h-7 px-2.5 text-xs font-bold text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/50 shrink-0"
                                  >
                                    {validatingCoupon && couponCode === c.code ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                      "Apply"
                                    )}
                                  </Button>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 rounded-xl text-xs space-y-1">
                      <div className="flex items-center justify-between font-bold text-emerald-900 dark:text-emerald-200">
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Coupon <strong>{appliedCoupon.code}</strong> Applied!</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          className="text-xs font-semibold text-rose-500 hover:text-rose-700 flex items-center gap-0.5 px-2 py-0.5 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        >
                          <X className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                      <p className="text-emerald-700 dark:text-emerald-300 text-[11px]">
                        🎉 You are saving ₹{discountAmount} on this order with this coupon!
                      </p>
                    </div>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2.5 text-xs border-t border-stone-100 dark:border-stone-800 pt-4">
                  <div className="flex justify-between text-stone-600 dark:text-stone-400">
                    <span>Original Plan MRP</span>
                    <span className={hasPlanDiscount ? "line-through text-stone-400" : "font-medium"}>
                      ₹{regularTotal}
                    </span>
                  </div>

                  {hasPlanDiscount && (
                    <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                      <span className="flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                        Plan Discount ({discountPercent}% OFF)
                      </span>
                      <span>-₹{planSavings}</span>
                    </div>
                  )}

                  {discountAmount > 0 && (
                    <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                      <span className="flex items-center gap-1">
                        <Tag className="w-3.5 h-3.5 text-emerald-500" />
                        Coupon ({appliedCoupon?.code || "APPLIED"})
                      </span>
                      <span>-₹{discountAmount}</span>
                    </div>
                  )}

                  {totalSavings > 0 && (
                    <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl p-2.5 flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-200 font-bold">
                      <span className="flex items-center gap-1">
                        🎉 Total Savings:
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400">₹{totalSavings}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-baseline pt-3 border-t border-stone-200 dark:border-stone-800 text-stone-900 dark:text-white">
                    <span className="text-sm font-bold">Total Payable</span>
                    <span className="text-2xl font-black text-emerald-800 dark:text-emerald-400">
                      ₹{finalPrice}
                    </span>
                  </div>
                </div>

                {/* Pay / Free Activate Button */}
                <Button
                  onClick={handlePayment}
                  disabled={loading}
                  className={`w-full h-12 text-white font-bold text-sm rounded-xl shadow-md transition-all gap-2 ${
                    finalPrice === 0
                      ? "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-500/25"
                      : "bg-emerald-800 hover:bg-emerald-600 shadow-emerald-600/20"
                  }`}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {finalPrice === 0 ? "Activating Free Subscription..." : "Initiating Razorpay..."}
                    </>
                  ) : finalPrice === 0 ? (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      Claim Free Access (₹0) & Activate
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Pay ₹{finalPrice} & Activate
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>

                {/* Trust and Payment Modes */}
                <div className="pt-2 text-center space-y-2">
                  <p className="text-[11px] text-stone-400 flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    {finalPrice === 0 ? "100% Free with Coupon • No Bank/Card Required" : "UPI, Credit/Debit Cards, NetBanking Supported"}
                  </p>
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="text-xs text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 underline font-medium"
                  >
                    Cancel and return
                  </button>
                </div>

              </div>
            </div>

          </div>
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  )
}
