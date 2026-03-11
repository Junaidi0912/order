"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";

const NAMA_EVENT = "Bisnis Day 2026";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) toast.error("Email atau password salah!");
    else { toast.success("Login berhasil!"); router.push("/admin/dashboard"); }
  }

  return (
    <main className="min-h-screen dot-pattern flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="navy-gradient px-6 py-8 text-center">
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <span className="text-3xl">⚙️</span>
            </div>
            <h1 className="text-white font-bold text-xl">{NAMA_EVENT}</h1>
            <p className="text-blue-200 text-sm mt-1">Login Admin</p>
          </div>

          <div className="px-6 py-6 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium text-sm">Email</Label>
              <Input
                type="email"
                placeholder="admin@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-xl border-gray-200"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium text-sm">Password</Label>
              <div className="relative">
                <Input
                  type={showPass ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  className="rounded-xl border-gray-200 pr-10"
                />
                <button
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  onClick={() => setShowPass(!showPass)}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              className="w-full py-3 bg-[#1a2744] text-white rounded-xl font-semibold hover:bg-[#243357] active:scale-95 transition-all mt-2"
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