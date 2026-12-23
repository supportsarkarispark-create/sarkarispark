"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { GraduationCap, Eye, EyeOff, AlertCircle } from "lucide-react"
import { toast } from "react-hot-toast"

export default function RegisterPage() {
  const router = useRouter()
  const { register } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const res = await register(formData)
      if (res?.requiresPayment) {
        toast.success("Account create ho gaya hai! Login activate karne ke liye plan chunein aur payment karein.", { duration: 5000 })
        router.push(`/payment?newAccount=true&email=${encodeURIComponent(formData.email)}`)
      } else {
        router.push("/dashboard")
      }
    } catch (error: any) {
      setError(error.response?.data?.message || "Registration failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-6 sm:mb-8">
          <Link href="/" className="inline-flex items-center space-x-2">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-[#065F46] shadow-sm">
              <GraduationCap className="h-5 w-5 sm:h-7 sm:w-7 text-white" />
            </div>
            <span className="text-xl sm:text-2xl font-black tracking-tight">
              <span className="text-[#1C1917] dark:text-stone-50">Sarkari</span>{" "}
              <span className="text-[#B45309] dark:text-amber-400">Spark</span>
            </span>
          </Link>
        </div>

        <Card>
          <CardHeader className="space-y-1 p-4 sm:p-6">
            <CardTitle className="text-xl sm:text-2xl text-center">Create an account</CardTitle>
            <CardDescription className="text-center text-sm sm:text-base">
              Begin your government exam preparation
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600 text-xs sm:text-sm">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <div className="space-y-2">
                <label htmlFor="name" className="text-xs sm:text-sm font-medium text-stone-700 dark:text-stone-300">
                  Full Name
                </label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="h-12 px-3.5 rounded-xl border-stone-200 dark:border-stone-800 text-sm sm:text-base placeholder:text-stone-400 focus:border-emerald-800 focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className="text-xs sm:text-sm font-medium text-stone-700 dark:text-stone-300">
                  Email
                </label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="h-12 px-3.5 rounded-xl border-stone-200 dark:border-stone-800 text-sm sm:text-base placeholder:text-stone-400 focus:border-emerald-800 focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="phone" className="text-xs sm:text-sm font-medium text-stone-700 dark:text-stone-300">
                  Phone Number
                </label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="Enter phone number"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="h-12 px-3.5 rounded-xl border-stone-200 dark:border-stone-800 text-sm sm:text-base placeholder:text-stone-400 focus:border-emerald-800 focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="password" className="text-xs sm:text-sm font-medium text-stone-700 dark:text-stone-300">
                    Password
                  </label>
                  <span className="text-xs text-muted-foreground font-normal">Min 6 characters</span>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Create password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    minLength={6}
                    className="h-12 px-3.5 pr-12 rounded-xl border-stone-200 dark:border-stone-800 text-sm sm:text-base placeholder:text-stone-400 focus:border-emerald-800 focus:ring-2 focus:ring-emerald-600/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center text-stone-400 hover:text-emerald-800 dark:text-stone-500 dark:hover:text-emerald-400 transition-colors cursor-pointer focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-start space-x-2.5 pt-1">
                <input
                  type="checkbox"
                  id="terms"
                  className="h-4 w-4 rounded border-stone-300 dark:border-stone-700 text-emerald-800 focus:ring-emerald-600 mt-0.5 shrink-0 cursor-pointer accent-emerald-800"
                  required
                />
                <label htmlFor="terms" className="text-xs sm:text-sm text-muted-foreground leading-snug cursor-pointer select-none">
                  I agree to the{" "}
                  <Link href="/terms" className="text-emerald-800 dark:text-emerald-400 font-semibold hover:underline">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy-policy" className="text-emerald-800 dark:text-emerald-400 font-semibold hover:underline">
                    Privacy Policy
                  </Link>
                </label>
              </div>

              <Button
                type="submit"
                className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-800 to-teal-800 hover:from-emerald-900 hover:to-teal-900 text-white font-bold text-sm shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
                disabled={isLoading}
              >
                {isLoading ? "Creating account..." : "Create Account"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-xs sm:text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link href="/login" className="text-primary hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
