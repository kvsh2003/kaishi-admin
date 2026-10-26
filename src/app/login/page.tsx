"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowRight, ShieldCheck, KeyRound, Loader2, RefreshCw, Eye, EyeOff, AlertCircle } from "lucide-react";
import { validateEmail, validatePassword, validateOTP } from "@/lib/validation";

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

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 bg-[#f4f4f3] overflow-hidden">
      {/* Background Architectural Lines */}
      <div className="absolute inset-0 pointer-events-none flex justify-between w-full opacity-30 z-0">
        <div className="w-px h-full bg-slate-400" />
        <div className="w-px h-full bg-slate-400" />
        <div className="w-px h-full bg-slate-400" />
        <div className="w-px h-full bg-slate-400" />
      </div>

      <div className="relative z-10 w-full max-w-md bg-white border border-slate-300 p-8 sm:p-10 shadow-2xl space-y-8">
        <div className="space-y-2 text-center">
          <div className="w-12 h-12 bg-slate-950 text-white flex items-center justify-center mx-auto mb-4 border border-slate-800 shadow-md">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
            Internal Operations Portal
          </span>
          <h1 className="text-3xl font-black text-slate-950 uppercase tracking-tight">
            Kaishi Admin
          </h1>
          <p className="text-xs text-slate-600 font-medium">
            {showOtpStep
              ? "Two-Factor Security Verification Required"
              : "Enter authorized credentials to access management dashboard."}
          </p>
        </div>

        {infoMessage && (
          <div className="p-3 bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold text-center rounded-xs">
            {infoMessage}
          </div>
        )}

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold text-center rounded-xs">
            {error}
          </div>
        )}

        {!showOtpStep ? (
          /* STEP 1: PASSWORD LOGIN FORM */
          <form onSubmit={handleLogin} noValidate className="space-y-5 text-left">
            <div>
              <label className="block text-xs font-bold text-slate-950 uppercase tracking-wider mb-1.5">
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
                  className={`w-full px-4 py-3 pl-10 border text-slate-950 text-sm focus:outline-none transition-colors ${
                    fieldErrors.email
                      ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                      : "border-slate-300 bg-slate-50 focus:border-slate-950 focus:bg-white"
                  }`}
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
              {fieldErrors.email && (
                <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{fieldErrors.email}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-950 uppercase tracking-wider mb-1.5">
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
                  className={`w-full px-4 py-3 pl-10 pr-10 border text-slate-950 text-sm focus:outline-none transition-colors ${
                    fieldErrors.password
                      ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                      : "border-slate-300 bg-slate-50 focus:border-slate-950 focus:bg-white"
                  }`}
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-950 transition-colors p-1"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 text-slate-600" />
                  ) : (
                    <Eye className="w-4 h-4 text-slate-600" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{fieldErrors.password}</span>
                </p>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-widest py-4 rounded-none transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Password...</span>
                  </>
                ) : (
                  <>
                    <span>Proceed to 2FA Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* STEP 2: 2FA OTP VERIFICATION FORM */
          <form onSubmit={handleVerifyOtp} noValidate className="space-y-5 text-left">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-700">
              <span className="font-bold text-slate-900 block">Sent to: {email}</span>
              <span className="text-[11px] text-slate-500">Code is valid for 10 minutes.</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-950 uppercase tracking-wider mb-1.5">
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
                  className={`w-full px-4 py-3 pl-10 border text-slate-950 text-lg font-mono tracking-widest text-center focus:outline-none bg-slate-50 uppercase font-black transition-colors ${
                    fieldErrors.otp
                      ? "border-rose-500 bg-rose-50/30 text-rose-950 focus:border-rose-600"
                      : "border-slate-300 focus:border-slate-950 focus:bg-white"
                  }`}
                />
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
              {fieldErrors.otp && (
                <p className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1 justify-center">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{fieldErrors.otp}</span>
                </p>
              )}
            </div>

            <div className="space-y-3 pt-2">
              <button
                type="submit"
                disabled={otpLoading || otp.length < 6}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-widest py-4 rounded-none transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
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
                  className="text-slate-600 hover:text-slate-950 font-bold underline cursor-pointer"
                >
                  ← Back to Password Login
                </button>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loading || resendCooldown > 0}
                  className="text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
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
  );
}
