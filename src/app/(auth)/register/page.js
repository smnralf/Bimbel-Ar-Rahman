"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { UserPlus } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "TENTOR"
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal mendaftar");
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Right Panel - Brand (Swapped for variation) */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 relative overflow-hidden flex-col justify-between p-12 order-2">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
        <div className="absolute top-[-20%] right-[-10%] w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-40"></div>
        
        <div className="relative z-10 flex justify-end">
          <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-sm mb-6 border border-white/10">
            <span className="text-white font-bold text-xl">AR</span>
          </div>
        </div>

        <div className="relative z-10 max-w-md ml-auto text-right">
          <h1 className="text-4xl font-bold text-white mb-6 leading-tight">
            Bergabung Bersama <br/>Tim Ar Rohman
          </h1>
          <p className="text-slate-300 text-lg font-medium leading-relaxed mb-8">
            Jadilah bagian dari misi kami untuk mencerdaskan generasi penerus dengan metode bimbingan belajar yang inovatif.
          </p>
        </div>
        
        <div className="relative z-10 text-right">
          <p className="text-slate-500 text-sm font-medium">
            &copy; {new Date().getFullYear()} Bimbel Ar Rohman. All rights reserved.
          </p>
        </div>
      </div>

      {/* Left Panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 overflow-y-auto order-1 bg-white shadow-[10px_0_30px_rgba(0,0,0,0.03)] z-10">
        <div className="w-full max-w-sm">
          <div className="text-center mb-10">
            <Image 
              src="/logo.jpg" 
              alt="Ar Rohman Logo" 
              width={80} 
              height={80} 
              className="mx-auto rounded-2xl shadow-sm border border-slate-100 mb-6" 
              unoptimized
            />
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Daftar Akun Tentor</h2>
            <p className="text-slate-500 text-sm mt-2 font-medium">Lengkapi biodata di bawah ini untuk mendaftar</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-sm text-center font-medium">
              {error}
            </div>
          )}
          
          {success && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-sm text-center font-medium flex flex-col items-center justify-center">
              Registrasi berhasil! 
              <span className="text-emerald-600 mt-1">Mengalihkan ke halaman login...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2 block">Nama Lengkap</label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-900 placeholder-slate-400 outline-none shadow-sm"
                placeholder="Misal: Andi Saputra"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2 block">Email Valid</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-900 placeholder-slate-400 outline-none shadow-sm"
                placeholder="nama@email.com"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2 block">Buat Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-900 placeholder-slate-400 outline-none shadow-sm"
                placeholder="Minimal 6 karakter"
                required
                minLength={6}
              />
            </div>

            <button
              type="submit"
              disabled={loading || success}
              className="w-full py-3.5 px-4 mt-6 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-lg transition-all hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? (
                <span>Memproses Data...</span>
              ) : (
                <>
                  <UserPlus size={18} />
                  <span>Daftar Sebagai Tentor</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center pt-6 border-t border-slate-100">
            <p className="text-sm font-medium text-slate-500">
              Sudah memiliki akun?{' '}
              <Link href="/login" className="text-slate-900 hover:text-blue-600 font-bold transition-colors">
                Masuk di sini
              </Link>
            </p>
          </div>
          
          <div className="mt-8 lg:hidden text-center">
            <p className="text-xs text-slate-400">
              &copy; {new Date().getFullYear()} Bimbel Ar Rohman.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
