"use client";

import { useState, useEffect } from "react";
import { UserPlus, UserCheck, Users, FileText, Download } from "lucide-react";
import { generateProgressReportPDF } from "../../../../utils/pdfGenerator";

export default function ManajemenSiswa() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    fullName: "", parentName: "", whatsapp: "", school: "",
    grade: "", program: "Calistung", frequency: "1", monthlyFee: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [generatingId, setGeneratingId] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const resStudents = await fetch('/api/students');
      const dataStudents = await resStudents.json();
      if (Array.isArray(dataStudents)) setStudents(dataStudents);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = { ...formData, frequency: parseInt(formData.frequency), monthlyFee: parseInt(formData.monthlyFee) };
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setSuccessMsg("Pendaftaran berhasil!");
        setFormData({ fullName: "", parentName: "", whatsapp: "", school: "", grade: "", program: "Calistung", frequency: "1", monthlyFee: "" });
        fetchData();
        setTimeout(() => setSuccessMsg(""), 5000);
      } else {
        const data = await res.json();
        alert(data.error || "Gagal mendaftarkan siswa");
      }
    } catch (e) { alert("Terjadi kesalahan sistem"); }
    setIsSubmitting(false);
  };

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

  return (
    <div className="space-y-8 pb-8 max-w-5xl mx-auto">
      <header>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Manajemen Data Siswa</h1>
        <p className="text-slate-500 text-sm mt-1">Daftarkan siswa baru ke dalam sistem bimbel.</p>
      </header>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-6 py-4 rounded-xl flex items-center space-x-3 shadow-sm">
          <UserCheck size={20} />
          <p className="text-sm font-medium">{successMsg}</p>
        </div>
      )}

      {/* Form Pendaftaran */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center space-x-2">
          <UserPlus size={18} className="text-slate-400" />
          <h2 className="text-sm font-semibold text-slate-800">Form Pendaftaran Siswa Baru</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Nama Lengkap Siswa</label>
              <input type="text" required value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" placeholder="Misal: Andi Saputra" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Asal Sekolah & Kelas</label>
              <div className="flex space-x-3">
                <input type="text" required value={formData.school} onChange={e => setFormData({...formData, school: e.target.value})} className="flex-1 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" placeholder="Asal Sekolah" />
                <input type="text" required value={formData.grade} onChange={e => setFormData({...formData, grade: e.target.value})} className="w-24 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-center" placeholder="Kelas" />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Nama Wali (Data Internal)</label>
              <input type="text" required value={formData.parentName} onChange={e => setFormData({...formData, parentName: e.target.value})} className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" placeholder="Misal: Bp. Budi" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Nomor WhatsApp Aktif</label>
              <input type="text" required value={formData.whatsapp} onChange={e => setFormData({...formData, whatsapp: e.target.value})} className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" placeholder="08xxxxxxxxxx" />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button type="submit" disabled={isSubmitting} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-sm font-medium rounded-lg shadow-sm transition-colors flex items-center space-x-2">
              <UserPlus size={16} />
              <span>{isSubmitting ? "Menyimpan Data..." : "Daftarkan Siswa Sekarang"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Tabel Daftar Siswa */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden min-h-[300px]">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center space-x-2">
          <Users size={18} className="text-slate-400" />
          <h2 className="text-sm font-semibold text-slate-800">Direktori Siswa & Laporan</h2>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-400">Loading data...</div>
          ) : students.length === 0 ? (
            <div className="p-10 text-center text-slate-500 text-sm">Belum ada data siswa terdaftar.</div>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-white text-slate-500">
                  <th className="py-3 px-6 font-medium">Siswa</th>
                  <th className="py-3 px-6 font-medium">NIS</th>
                  <th className="py-3 px-6 font-medium">Program</th>
                  <th className="py-3 px-6 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-6">
                      <p className="font-semibold text-slate-900">{s.fullName}</p>
                      <p className="text-xs text-slate-500">{s.grade} - {s.originSchool}</p>
                    </td>
                    <td className="py-3 px-6 text-slate-600 font-mono text-xs">{s.nis}</td>
                    <td className="py-3 px-6 text-slate-600">{s.program}</td>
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
                            <span>Cetak Progress</span>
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
    </div>
  );
}
