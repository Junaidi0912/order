"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Eye, EyeOff, UtensilsCrossed } from "lucide-react";

const NAMA_EVENT = "Dapur Trilogii";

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
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-yellow-200">
          <div className="trilogii-gradient px-6 py-8 text-center relative text-slate-900 border-b border-yellow-300">
            <div className="w-16 h-16 bg-white/80 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xs border border-yellow-300">
              <UtensilsCrossed className="w-8 h-8 text-slate-900" />
            </div>
            <h1 className="text-slate-900 font-black text-2xl tracking-tight">{NAMA_EVENT}</h1>
            <p className="text-slate-800 text-xs font-bold uppercase tracking-wider mt-1">Admin Panel Login</p>
          </div>

          <div className="px-6 py-6 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-slate-800 font-bold text-sm">Email Admin</Label>
              <Input
                type="email"
                placeholder="admin@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-xl border-slate-300 focus:border-yellow-500 focus:ring-yellow-400"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-slate-800 font-bold text-sm">Password</Label>
              <div className="relative">
                <Input
                  type={showPass ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  className="rounded-xl border-slate-300 pr-10 focus:border-yellow-500 focus:ring-yellow-400"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  onClick={() => setShowPass(!showPass)}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              className="w-full py-3.5 bg-slate-900 text-yellow-400 rounded-2xl font-black tracking-wide hover:bg-slate-800 shadow-md active:scale-95 transition-all mt-2"
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? "Memproses..." : "Login Admin →"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}