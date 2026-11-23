"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowRight, ArrowLeft, ShieldCheck, KeyRound, Loader2, RefreshCw, Eye, EyeOff, AlertCircle } from "lucide-react";
import { validateEmail, validatePassword, validateOTP } from "@/lib/validation";
import { BrandLogo } from "@/components/BrandLogo";

export default function LoginPage() {
  const [email, setEmail] = useState("example@gmail.com");
  const [password, setPassword] = useState("examplepassword");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});

  // 2FA OTP state
  const [showOtpStep, setShowOtpStep] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const router = useRouter();

  // Prevent rendering /login if user is already authenticated
  React.useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.success && data?.user) {
          router.replace("/dashboard");
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [router]);

  React.useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const validateField = (field: string, val: string) => {
    let err: string | null = null;
    if (field === "email") {
      err = validateEmail(val);
    } else if (field === "password") {
      err = validatePassword(val, true, 6);
    } else if (field === "otp") {
      err = validateOTP(val);
    }

    setFieldErrors((prev) => {
      const next = { ...prev };
      if (err) next[field] = err;
      else delete next[field];
      return next;
    });
    return err;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    const emailErr = validateEmail(email);
    const pwdErr = validatePassword(password, true, 6);
    const errors: { [key: string]: string } = {};
    if (emailErr) errors.email = emailErr;
    if (pwdErr) errors.password = pwdErr;

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();
      if (data.success && data.requireOtp) {
        setShowOtpStep(true);
        setOtp("");
        setResendCooldown(30);
        setInfoMessage(data.message || "Password verified! Check your email for the 6-digit security code.");
      } else if (data.success) {
        router.push("/dashboard");
      } else {
        setError(data.message || "Invalid credentials");
      }
    } catch (err) {
      setError("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const otpErr = validateOTP(otp);
    if (otpErr) {
      setFieldErrors({ otp: otpErr });
      return;
    }

    setFieldErrors({});
    setOtpLoading(true);

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
      });

      const data = await res.json();
      if (data.success) {
        router.push("/dashboard");
      } else {
        setError(data.message || "Invalid or expired verification code");
      }
    } catch (err) {
      setError("Server error during verification. Please try again.");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || loading) return;
    setLoading(true);
    setError("");
    setInfoMessage("");
    setOtp("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.success) {
        setInfoMessage("A new 6-digit security verification code was sent to your email.");
        setResendCooldown(30);
      } else {
        setError(data.message || "Failed to resend verification code.");
      }
    } catch (err) {
      setError("Error resending code.");
    } finally {
      setLoading(false);
    }
  };

  // Enforce White Mode Only on login page to match landing page
  React.useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark");
    root.classList.add("light");
    root.setAttribute("data-theme", "light");
  }, []);

  return (
    <div className="min-h-screen w-full bg-white text-zinc-900 font-sans antialiased flex flex-col">
      {/* Top Editorial Bar with Back to Home */}
      <header className="w-full border-b border-zinc-200/70 bg-white/90 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogo />
            <span className="hidden sm:inline-flex px-2.5 py-0.5 text-[10px] font-semibold bg-[#f4f4f2] text-zinc-700 border border-zinc-200/80 rounded-full">
              System v2
            </span>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#f4f4f2] hover:bg-zinc-200/80 text-zinc-800 text-xs font-medium transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Full-Page Split Editorial Login Layout */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-10 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Bionova Pastel-Glass Visual Showcase */}
        <div className="hidden lg:flex lg:col-span-6 flex-col gap-4">
          <div
            className="relative rounded-[28px] p-8 text-white overflow-hidden min-h-[290px] flex flex-col justify-between shadow-sm"
            style={{
              background:
                "linear-gradient(135deg, #8b90de 0%, #6f75cb 55%, #9ca1eb 100%)",
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -bottom-12 w-64 h-64 rounded-full opacity-90"
              style={{
                background:
                  "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.92) 0%, rgba(214,226,255,0.55) 26%, rgba(124,132,230,0.45) 58%, rgba(79,70,229,0.55) 100%)",
                boxShadow:
                  "inset -12px -16px 32px rgba(67,56,202,0.45), inset 10px 10px 24px rgba(255,255,255,0.85)",
              }}
            />
            <span className="relative z-10 self-start px-3 py-1 rounded-full bg-white/95 text-zinc-900 text-[11px] font-semibold">
              Internal Operations Portal · System v2
            </span>
            <div className="relative z-10 max-w-md space-y-2 pt-10">
              <h2 className="text-3xl font-medium tracking-tight leading-tight">
                Empower your studio team with real-time clarity.
              </h2>
              <p className="text-xs text-white/85 leading-relaxed">
                Protected by 2-Factor email verification, 7-day persistent sessions, and role-based module permissions.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div
              className="rounded-[22px] p-5 text-white space-y-2"
              style={{
                background: "linear-gradient(155deg, #b8dbff 0%, #7cb8fb 100%)",
              }}
            >
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white text-zinc-900 text-[10px] font-semibold">
                security
              </span>
              <div className="text-base font-medium leading-snug">
                2FA Email Verification
              </div>
              <p className="text-[11px] text-white/90">
                1-week authenticated session per login.
              </p>
            </div>

            <div
              className="relative rounded-[22px] p-5 text-white overflow-hidden space-y-2"
              style={{
                background: "linear-gradient(155deg, #f3d2f7 0%, #df9ee7 100%)",
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-40"
                style={{
                  background:
                    "repeating-linear-gradient(90deg, rgba(255,255,255,0.45) 0px, rgba(255,255,255,0.08) 8px, rgba(192,132,252,0.18) 14px)",
                }}
              />
              <span className="relative z-10 inline-block px-2.5 py-0.5 rounded-full bg-white text-zinc-900 text-[10px] font-semibold">
                access
              </span>
              <div className="relative z-10 text-base font-medium leading-snug">
                Role-Based Controls
              </div>
              <p className="relative z-10 text-[11px] text-white/95">
                Tailored workspace modules per admin role.
              </p>
            </div>
          </div>
        </div>

        {/* Right Clean Sign-In Card */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-md bg-white border border-zinc-200/90 rounded-[24px] p-7 sm:p-9 shadow-[0_20px_50px_-18px_rgba(15,23,42,0.1)] space-y-6">
            <div className="space-y-1.5">
              <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#eef4ff] text-zinc-800 text-[10px] font-semibold">
                Authorized Personnel Only
              </span>
              <h1 className="text-2xl font-semibold text-zinc-900 tracking-tight">
                {showOtpStep ? "Verify Your Identity" : "Sign in to Kaishi Admin"}
              </h1>
              <p className="text-xs text-zinc-500">
                {showOtpStep
                  ? "Enter the 6-digit security code sent to your email."
                  : "Enter your authorized credentials to access the dashboard."}
              </p>
            </div>

        {infoMessage && (
          <div className="p-3 bg-sky-50 border border-sky-200/80 text-sky-800 text-xs font-medium text-center rounded-lg">
            {infoMessage}
          </div>
        )}

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200/80 text-rose-700 text-xs font-medium text-center rounded-lg">
            {error}
          </div>
        )}

        {!showOtpStep ? (
          /* STEP 1: PASSWORD LOGIN FORM */
          <form onSubmit={handleLogin} noValidate className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Admin Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) validateField("email", e.target.value);
                  }}
                  onBlur={(e) => validateField("email", e.target.value)}
                  placeholder="kaishiinnovations@gmail.com"
                  className={`w-full px-3.5 py-2.5 pl-9 border rounded-lg text-zinc-900 text-xs focus:outline-none transition-colors ${
                    fieldErrors.email
                      ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                      : "border-zinc-200 bg-[#f8f8f7] focus:border-zinc-900 focus:bg-white"
                  }`}
                />
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
              {fieldErrors.email && (
                <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{fieldErrors.email}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Admin Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) validateField("password", e.target.value);
                  }}
                  onBlur={(e) => validateField("password", e.target.value)}
                  placeholder="••••••••••••"
                  className={`w-full px-3.5 py-2.5 pl-9 pr-9 border rounded-lg text-zinc-900 text-xs focus:outline-none transition-colors ${
                    fieldErrors.password
                      ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                      : "border-zinc-200 bg-[#f8f8f7] focus:border-zinc-900 focus:bg-white"
                  }`}
                />
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900 transition-colors p-1"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{fieldErrors.password}</span>
                </p>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs py-3 rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xs disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Password...</span>
                  </>
                ) : (
                  <>
                    <span>Proceed to 2FA Code</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* STEP 2: 2FA OTP VERIFICATION FORM */
          <form onSubmit={handleVerifyOtp} noValidate className="space-y-4 text-left">
            <div className="p-3 bg-[#f8f8f7] border border-zinc-200/80 rounded-lg text-xs text-zinc-600">
              <span className="font-semibold text-zinc-900 block">Sent to: {email}</span>
              <span className="text-[11px] text-zinc-400">Code is valid for 10 minutes.</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                6-Digit Verification Code
              </label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/\D/g, "");
                    setOtp(cleaned);
                    if (fieldErrors.otp) validateField("otp", cleaned);
                  }}
                  onBlur={(e) => validateField("otp", e.target.value)}
                  placeholder="123456"
                  className={`w-full px-4 py-2.5 pl-9 border rounded-lg text-zinc-900 text-base font-mono tracking-widest text-center focus:outline-none bg-[#f8f8f7] font-semibold transition-colors ${
                    fieldErrors.otp
                      ? "border-rose-400 bg-rose-50/30 text-rose-950 focus:border-rose-500"
                      : "border-zinc-200 focus:border-zinc-900 focus:bg-white"
                  }`}
                />
                <KeyRound className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
              {fieldErrors.otp && (
                <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 mt-1 justify-center">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{fieldErrors.otp}</span>
                </p>
              )}
            </div>

            <div className="space-y-3 pt-2">
              <button
                type="submit"
                disabled={otpLoading || otp.length < 6}
                className="w-full bg-[#111111] hover:bg-zinc-800 text-white font-medium text-xs py-3 rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xs disabled:opacity-50"
              >
                {otpLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Authenticating OTP...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verify Code & Unlock Dashboard</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-between pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => setShowOtpStep(false)}
                  className="text-zinc-500 hover:text-zinc-900 font-medium cursor-pointer"
                >
                  ← Back to Login
                </button>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loading || resendCooldown > 0}
                  className="text-[#0090ff] hover:text-sky-700 font-medium flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
                  <span>
                    {loading
                      ? "Sending..."
                      : resendCooldown > 0
                      ? `Resend Code (${resendCooldown}s)`
                      : "Resend Code"}
                  </span>
                </button>
              </div>
            </div>
          </form>
        )}
          </div>
        </div>
      </main>
    </div>
  );
}
