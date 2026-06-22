"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { GraduationCap, Users, Calendar, ArrowUpRight } from "lucide-react";

export default function TentorDashboard() {
  const [stats, setStats] = useState({ studentCount: 0 });

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => {
        if (data && !data.error) setStats({ studentCount: data.activeStudents });
      })
      .catch(console.error);
  }, []);

  return (
    <div className="space-y-6 pb-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Portal Pengajar</h1>
        <p className="text-slate-500 text-sm mt-1">Selamat datang kembali! Berikut ringkasan kelas Anda hari ini.</p>
      </header>

      {/* Welcome Card */}
      <div className="bg-slate-900 rounded-xl p-8 shadow-sm border border-slate-800 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <GraduationCap size={120} />
        </div>
        <div className="relative z-10 max-w-lg">
          <h2 className="text-2xl font-bold mb-2">Siap untuk mengajar hari ini?</h2>
          <p className="text-slate-400 text-sm mb-6 leading-relaxed">
            Pastikan Anda mengisi Log KBM (Kegiatan Belajar Mengajar) setiap selesai kelas agar progres siswa tercatat dengan baik dan laporan otomatis terbuat untuk orang tua.
          </p>
          <Link href="/tentor/kbm">
            <button className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors border border-blue-500 hover:border-blue-400">
              Isi Log KBM Sekarang
            </button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Info Card */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center border border-blue-100">
            <Users size={28} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 mb-1">Siswa Terdaftar (Global)</p>
            <p className="text-3xl font-bold text-slate-900">{stats.studentCount} <span className="text-sm font-semibold text-slate-400">Siswa Aktif</span></p>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 gap-4">
          <Link href="/tentor/siswa" className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:border-blue-500 hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="text-slate-400 group-hover:text-blue-600 transition-colors mb-4">
              <Users size={24} />
            </div>
            <div className="flex justify-between items-end">
              <p className="text-sm font-semibold text-slate-800">Daftarkan Siswa</p>
              <ArrowUpRight size={16} className="text-slate-300 group-hover:text-blue-500" />
            </div>
          </Link>
          <Link href="/tentor/jadwal" className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:border-blue-500 hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="text-slate-400 group-hover:text-blue-600 transition-colors mb-4">
              <Calendar size={24} />
            </div>
            <div className="flex justify-between items-end">
              <p className="text-sm font-semibold text-slate-800">Jadwal Kelas</p>
              <ArrowUpRight size={16} className="text-slate-300 group-hover:text-blue-500" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
