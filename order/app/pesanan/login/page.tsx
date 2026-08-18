"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginPenjual } from "@/lib/auth";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";

const NAMA_EVENT = "Bisnis Day 2026";

export default function PenjualLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleLogin() {
    setLoading(true);
    const berhasil = loginPenjual(username, password);
    setLoading(false);
    if (berhasil) { toast.success("Login berhasil!"); router.push("/pesanan"); }
    else toast.error("Username atau password salah!");
  }

  return (
    <main className="min-h-screen dot-pattern flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
          {/* Header */}
          <div className="ocean-gradient px-6 py-8 text-center relative">
            <div className="absolute top-2 left-2 text-2xl opacity-20">🌊</div>
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-inner">
              <span className="text-3xl">📋</span>
            </div>
            <h1 className="text-white font-extrabold text-xl tracking-tight">{NAMA_EVENT}</h1>
            <p className="text-sky-200 text-xs font-semibold uppercase tracking-wider mt-1">Login Penjual</p>
          </div>

          {/* Form */}
          <div className="px-6 py-6 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-slate-700 font-semibold text-sm">Username</Label>
              <Input
                placeholder="Masukkan username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="rounded-xl border-slate-200 focus:border-sky-400 focus:ring-sky-400"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-slate-700 font-semibold text-sm">Password</Label>
              <div className="relative">
                <Input
                  type={showPass ? "text" : "password"}
                  placeholder="Masukkan password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  className="rounded-xl border-slate-200 pr-10 focus:border-sky-400 focus:ring-sky-400"
                />
                <button
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650"
                  onClick={() => setShowPass(!showPass)}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-bold tracking-wide hover:bg-primary/95 shadow-md active:scale-95 transition-all mt-2"
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? "Memproses..." : "Login →"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}