"use client";

import { useState } from "react";
import Link from "next/link";
import SidebarNav from "./SidebarNav";
import { Bell, UserCircle2, Menu, X } from "lucide-react";

export default function DashboardShell({ children, userRole }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const roleLabel = {
    OWNER: "Owner / Admin",
    TENTOR: "Tentor",
    PARENT: "Orang Tua",
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900 selection:bg-blue-100 relative">
      
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-[280px] bg-white text-slate-600 flex flex-col border-r border-slate-200 shadow-[4px_0_24px_rgba(0,0,0,0.02)] transition-transform duration-300 ease-in-out
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}>
        {/* Logo Section */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between lg:justify-start">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white border border-slate-100 rounded-xl flex items-center justify-center p-1 shadow-sm shrink-0">
              <img src="/logo.jpg" alt="Logo" className="w-full h-full object-contain rounded-lg" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight leading-tight">Ar Rohman</h2>
              <p className="text-indigo-600 text-[10px] uppercase font-bold tracking-wider">Bimbel System</p>
            </div>
          </div>
          <button 
            onClick={() => setIsMobileOpen(false)}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 lg:hidden transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <SidebarNav userRole={userRole} onNavigate={() => setIsMobileOpen(false)} />

        {/* User Info + Logout */}
        <div className="p-4 border-t border-slate-100 bg-white">
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/60 shadow-sm">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-indigo-600 shrink-0 shadow-sm">
                <UserCircle2 size={18} />
              </div>
              <div className="overflow-hidden">
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Session</p>
                <p className="text-sm font-bold text-slate-800 truncate">{roleLabel[userRole] || 'Tentor'}</p>
              </div>
            </div>
            <Link href="/login" className="block w-full">
              <button className="w-full py-2 bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 text-xs font-semibold rounded-lg transition-colors border border-slate-200 hover:border-rose-200 shadow-sm">
                Sign Out
              </button>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 h-screen overflow-y-auto relative bg-slate-50 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 md:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setIsMobileOpen(true)}
              className="p-2 -ml-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 lg:hidden transition-colors"
            >
              <Menu size={24} />
            </button>
            <div className="text-slate-500 text-sm font-medium hidden sm:block">
              {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
            <div className="text-slate-500 text-sm font-bold sm:hidden">
              Ar Rohman
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-colors">
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="p-4 md:p-8 max-w-7xl w-full mx-auto relative z-10">
          {children}
        </div>
      </main>
    </div>
  );
}
