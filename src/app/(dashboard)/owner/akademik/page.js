"use client";

import { useState, useEffect } from "react";
import { Search, GraduationCap, CalendarDays, FileText } from "lucide-react";
import { generateProgressReportPDF } from "../../../../utils/pdfGenerator";

export default function MasterAkademik() {
  const [activeTab, setActiveTab] = useState("siswa");
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [generatingId, setGeneratingId] = useState(null);

  useEffect(() => {
    fetch('/api/students')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setStudents(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = students.filter(s =>
    s.fullName.toLowerCase().includes(search.toLowerCase()) ||
    s.nis.toLowerCase().includes(search.toLowerCase())
  );

  const generatePDF = async (student) => {
    setGeneratingId(student.id);
    try {
      const res = await fetch(`/api/students/${student.id}/progress`);
      if (!res.ok) throw new Error("Gagal mengambil data riwayat");
      const progressData = await res.json();
      
      generateProgressReportPDF(student, progressData);
      setGeneratingId(null);
    } catch (err) {
      console.error(err);
      alert("Gagal menghasilkan PDF. Pastikan module jspdf sudah terinstall dan API berfungsi.");
      setGeneratingId(null);
    }
  };

  const activeCount = students.filter(s => s.status === "aktif").length;

  return (
    <div className="space-y-6 pb-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Master Akademik</h1>
          <p className="text-slate-500 text-sm mt-1">Kelola direktori siswa dan jadwal operasional pusat.</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button 
            onClick={() => setActiveTab('siswa')} 
            className={`flex items-center space-x-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${activeTab === 'siswa' ? 'bg-white text-slate-900 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <GraduationCap size={16} />
            <span>Data Siswa</span>
          </button>
          <button 
            onClick={() => setActiveTab('jadwal')} 
            className={`flex items-center space-x-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${activeTab === 'jadwal' ? 'bg-white text-slate-900 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <CalendarDays size={16} />
            <span>Jadwal Global</span>
          </button>
        </div>
      </header>

      {activeTab === 'siswa' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-white flex flex-col md:flex-row justify-between items-center gap-4">
            <h2 className="text-sm font-semibold text-slate-800">Total Siswa: <span className="text-blue-600 ml-1">{loading ? '...' : activeCount} Aktif</span></h2>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                value={search} 
                onChange={e => setSearch(e.target.value)} 
                placeholder="Cari NIS atau Nama..." 
                className="pl-9 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-64 transition-all" 
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-10 text-center text-sm text-slate-400">Loading data...</div>
            ) : filtered.length === 0 ? (
              <div className="p-10 text-center text-slate-500 text-sm">
                {search ? 'Pencarian tidak ditemukan.' : 'Belum ada data siswa.'}
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                    <th className="py-3 px-6 font-medium">NIS</th>
                    <th className="py-3 px-6 font-medium">Nama Siswa</th>
                    <th className="py-3 px-6 font-medium">Program</th>
                    <th className="py-3 px-6 font-medium">Tipe Kelas</th>
                    <th className="py-3 px-6 font-medium">SPP / Bulan</th>
                    <th className="py-3 px-6 font-medium text-center">Status</th>
                    <th className="py-3 px-6 font-medium text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-6 font-medium text-slate-500">{s.nis}</td>
                      <td className="py-3 px-6 font-medium text-slate-900">{s.fullName}</td>
                      <td className="py-3 px-6 text-slate-600">{s.program || '-'}</td>
                      <td className="py-3 px-6">
                        <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md text-[11px] font-medium border border-slate-200">
                          {s.classType || '-'} ({s.frequency}x)
                        </span>
                      </td>
                      <td className="py-3 px-6 text-slate-700">Rp {(s.monthlyFee || 0).toLocaleString('id-ID')}</td>
                      <td className="py-3 px-6 text-center">
                        <span className={`inline-flex px-2 py-1 rounded-md text-[11px] font-semibold tracking-wide ${s.status === 'aktif' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="py-3 px-6 text-right">
                        <button 
                          onClick={() => generatePDF(s)}
                          disabled={generatingId === s.id}
                          className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-xs font-semibold rounded-md transition-colors border border-indigo-200 disabled:opacity-50"
                        >
                          {generatingId === s.id ? (
                            <span>Memproses...</span>
                          ) : (
                            <>
                              <FileText size={14} />
                              <span>Cetak</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeTab === 'jadwal' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"].map(day => (
            <div key={day} className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-800 mb-3 pb-3 border-b border-slate-100">{day}</h3>
              <div className="space-y-3">
                <div className="p-3 rounded-lg border border-slate-200 hover:border-blue-300 transition-colors cursor-pointer bg-slate-50">
                  <p className="text-[11px] font-semibold text-blue-600 mb-1">15:30 - 16:30</p>
                  <p className="text-sm font-medium text-slate-900">Calistung Reguler</p>
                  <p className="text-xs text-slate-500 mt-1">Kak Putri • 5 Anak</p>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 hover:border-indigo-300 transition-colors cursor-pointer bg-slate-50">
                  <p className="text-[11px] font-semibold text-indigo-600 mb-1">18:30 - 19:30</p>
                  <p className="text-sm font-medium text-slate-900">SD 4-6 Privat</p>
                  <p className="text-xs text-slate-500 mt-1">Kak Budi • 1 Anak</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
