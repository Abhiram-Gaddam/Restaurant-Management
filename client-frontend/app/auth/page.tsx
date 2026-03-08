// src/app/auth/page.tsx
"use client";

import { useEffect, useState, Suspense } from "react"; // Added Suspense
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation"; // Added useSearchParams
import { ArrowLeft, Loader2 } from "lucide-react";

function AuthContent() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams(); // Properly initialize searchParams

  // Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // FIX 1: Move the redirect logic to a top-level useEffect
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const redirectPath = searchParams.get("redirect");
      if (redirectPath === "book") {
        // Carry over the table, date, and time parameters to the confirmation page
        const params = searchParams.toString();
        router.push(`/app/reservations/confirm?${params}`);
      } else {
        const storedUser = localStorage.getItem("user");
        const user = storedUser ? JSON.parse(storedUser) : null;
        router.push(user?.role === "admin" ? "/admin/overview" : "/app/dashboard");
      }
    }
  }, [router, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
    const body = isLogin 
      ? { email, password } 
      : { name, email, password, role: "user" };

    try {
      const res = await fetch(`http://localhost:5000${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      if (isLogin) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        
        // FIX 2: Handle redirect immediately after successful login
        const redirectPath = searchParams.get("redirect");
        if (redirectPath === "book") {
          const params = searchParams.toString();
          router.push(`/app/reservations/confirm?${params}`);
        } else if (data.user.role === "admin") {
          router.push("/admin/overview");
        } else {
          router.push("/app/dashboard");
        }
      } else {
        setIsLogin(true);
        setError("Registration successful. Please log in.");
        setPassword("");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex">
      {/* Left Side - Image/Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#1C2434] text-white flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center mix-blend-overlay"></div>
        <div className="relative z-10">
          <Link href="/" className="font-serif text-3xl tracking-tight">comKIt</Link>
        </div>
        <div className="relative z-10 max-w-lg">
          <h2 className="font-serif text-5xl leading-tight mb-6">
            Begin your culinary journey with us.
          </h2>
          <p className="text-[#9CA3AF] text-lg font-light">
            Manage your reservations, explore exclusive seasonal menus, and experience dining without compromise.
          </p>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 sm:px-16 md:px-24">
        <div className="w-full max-w-md mx-auto">
          <Link href="/" className="flex items-center gap-2 text-sm font-medium text-[#6B7280] hover:text-[#1C2434] transition-colors mb-12">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>

          <div className="mb-10">
            <h1 className="font-serif text-4xl text-[#111827] mb-3">
              {isLogin ? "Welcome Back" : "Create Account"}
            </h1>
            <p className="text-[#6B7280] text-sm">
              {isLogin 
                ? "Enter your credentials to access your account." 
                : "Register to manage reservations and orders."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {error && (
              <div className={`p-4 text-sm border font-bold ${error.includes("successful") ? "bg-green-50 text-green-800 border-green-200" : "bg-red-50 text-red-800 border-red-200"}`}>
                {error}
              </div>
            )}

            {!isLogin && (
              <div className="flex flex-col gap-2">
                <label className="text-sm font-bold text-[#111827]">Full Name</label>
                <input 
                  type="text" 
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="border border-[#9CA3AF] px-4 py-3 text-sm text-[#111827] font-medium focus:border-[#1C2434] outline-none bg-white shadow-sm"
                  placeholder="John Doe"
                />
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-[#111827]">Email Address</label>
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border border-[#9CA3AF] px-4 py-3 text-sm text-[#111827] font-medium focus:border-[#1C2434] outline-none bg-white shadow-sm"
                placeholder="you@example.com"
              />
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-[#111827]">Password</label>
                {isLogin && (
                  <button type="button" className="text-xs text-[#6B7280] hover:text-[#1C2434] transition-colors">
                    Forgot password?
                  </button>
                )}
              </div>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border border-[#9CA3AF] px-4 py-3 text-sm text-[#111827] font-medium focus:border-[#1C2434] outline-none bg-white shadow-sm"
                placeholder="••••••••"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="mt-4 bg-[#1C2434] text-white py-4 text-sm font-bold uppercase tracking-widest hover:bg-black transition-all flex justify-center items-center disabled:opacity-70"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isLogin ? "Sign In" : "Register")}
            </button>
          </form>

          <div className="mt-8 text-center border-t border-[#E5E7EB] pt-8">
            <p className="text-sm text-[#6B7280]">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button 
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError("");
                }}
                className="font-bold text-[#1C2434] hover:underline"
              >
                {isLogin ? "Create one" : "Sign in"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// FIX 3: Export with Suspense wrapper (required for useSearchParams in Next.js)
export default function AuthPage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-[#1C2434]" /></div>}>
      <AuthContent />
    </Suspense>
  );
}