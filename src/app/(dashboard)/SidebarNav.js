"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Wallet, GraduationCap, Users, Package, FileText, Calendar, ScrollText, FileBarChart } from "lucide-react";

export default function SidebarNav({ userRole, onNavigate }) {
  const pathname = usePathname();

  const navLinks = {
    OWNER: [
      { name: "Overview", href: "/owner", icon: LayoutDashboard },
      { name: "Keuangan", href: "/owner/keuangan", icon: Wallet },
      { name: "Laporan PDF", href: "/owner/laporan", icon: FileBarChart },
      { name: "Akademik", href: "/owner/akademik", icon: GraduationCap },
      { name: "Data Staff", href: "/owner/hr", icon: Users },
      { name: "Inventaris", href: "/owner/inventaris", icon: Package },
    ],
    TENTOR: [
      { name: "Overview", href: "/tentor", icon: LayoutDashboard },
      { name: "Registrasi Siswa", href: "/tentor/siswa", icon: FileText },
      { name: "Jadwal Kelas", href: "/tentor/jadwal", icon: Calendar },
      { name: "Log Presensi", href: "/tentor/kbm", icon: ScrollText },
    ]
  };

  const links = navLinks[userRole || "TENTOR"];

  const isActive = (href) => {
    if (href === "/owner" || href === "/tentor") {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <nav className="flex-1 px-3 py-4 space-y-1 relative z-10 overflow-y-auto">
      <div className="px-3 mb-2">
        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Main Menu</p>
      </div>
      {links?.map((link) => {
        const active = isActive(link.href);
        const Icon = link.icon;
        return (
          <Link
            key={link.name}
            href={link.href}
            onClick={onNavigate}
            className={`
              flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative text-sm font-semibold tracking-wide
              ${active
                ? 'bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-100/50'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }
            `}
          >
            {active && (
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-indigo-600 rounded-r-md shadow-[0_0_8px_rgba(79,70,229,0.4)]"></div>
            )}
            
            <Icon size={18} className={`transition-all duration-200 ${active ? 'text-indigo-600 scale-110' : 'text-slate-400 group-hover:text-indigo-500 group-hover:scale-110'}`} />
            <span>{link.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
