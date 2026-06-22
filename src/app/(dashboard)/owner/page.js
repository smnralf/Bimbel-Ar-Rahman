"use client";

import { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import Link from "next/link";
import { Users, BookOpen, Wallet, Package, GraduationCap, ArrowUpRight, Activity } from "lucide-react";

export default function OwnerDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => {
        if (data && !data.error) setStats(data);
        else setStats({ chartData: [], activeStudents: 0, activeTentors: 0, monthlyIncome: "0" });
        setLoading(false);
      })
      .catch(() => {
        setStats({ chartData: [], activeStudents: 0, activeTentors: 0, monthlyIncome: "0" });
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6 pb-8">
      <header className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Overview Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Ringkasan metrik operasional dan keuangan hari ini.</p>
        </div>
      </header>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Siswa Aktif</p>
            <p className="text-2xl font-semibold text-slate-900 mt-1">{loading ? '...' : stats?.activeStudents}</p>
          </div>
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <GraduationCap size={20} />
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Total Tentor</p>
            <p className="text-2xl font-semibold text-slate-900 mt-1">{loading ? '...' : stats?.activeTentors}</p>
          </div>
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
            <Users size={20} />
          </div>
        </div>

        <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-400">Pemasukan Bulan Ini</p>
            <p className="text-2xl font-semibold text-white mt-1">Rp {loading ? '...' : stats?.monthlyIncome}</p>
          </div>
          <div className="p-2 bg-slate-800 text-green-400 rounded-lg border border-slate-700">
            <Wallet size={20} />
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-2 mb-6">
          <Activity size={18} className="text-slate-400" />
          <h3 className="text-base font-semibold text-slate-900">Arus Kas (6 Bulan Terakhir)</h3>
        </div>
        <div className="h-[320px] w-full">
          {loading ? (
            <div className="w-full h-full flex items-center justify-center text-sm text-slate-400">Loading chart data...</div>
          ) : stats?.chartData?.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPemasukan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPengeluaran" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} tickFormatter={(value) => value >= 1000000 ? `${(value/1000000).toFixed(1)}M` : `${value/1000}k`} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                  formatter={(value) => [`Rp ${value.toLocaleString('id-ID')}`, undefined]}
                />
                <Area type="monotone" dataKey="Pemasukan" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorPemasukan)" />
                <Area type="monotone" dataKey="Pengeluaran" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorPengeluaran)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-sm text-slate-400">
              Belum ada data transaksi.
            </div>
          )}
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { href: "/owner/keuangan", icon: Wallet, label: "Keuangan" },
          { href: "/owner/akademik", icon: BookOpen, label: "Akademik" },
          { href: "/owner/hr", icon: Users, label: "Data Staff" },
          { href: "/owner/inventaris", icon: Package, label: "Inventaris" },
        ].map((item) => (
          <Link key={item.href} href={item.href} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:border-blue-500 hover:shadow-md transition-all group flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="text-slate-400 group-hover:text-blue-600 transition-colors">
                <item.icon size={20} />
              </div>
              <p className="text-sm font-medium text-slate-700 group-hover:text-slate-900">{item.label}</p>
            </div>
            <ArrowUpRight size={16} className="text-slate-300 group-hover:text-blue-500" />
          </Link>
        ))}
      </div>
    </div>
  );
}
