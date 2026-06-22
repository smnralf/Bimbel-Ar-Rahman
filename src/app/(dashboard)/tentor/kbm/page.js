"use client";

import { useState, useEffect } from "react";
import { ScrollText, CheckCircle2, Users } from "lucide-react";

export default function LogKBM() {
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [attendance, setAttendance] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetch('/api/students')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          const active = data.filter(s => s.status === 'aktif');
          setStudents(active);
          // Default semua hadir
          const defaultAtt = {};
          active.forEach(s => { defaultAtt[s.id] = 'Hadir'; });
          setAttendance(defaultAtt);
        }
        setLoadingStudents(false);
      })
      .catch(() => setLoadingStudents(false));
  }, []);

  const handleAttChange = (studentId, value) => {
    setAttendance(prev => ({ ...prev, [studentId]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulasi simpan (bisa disambungkan ke API log KBM nanti)
    setTimeout(() => {
      setIsSubmitting(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }, 800);
  };

  return (
    <div className="space-y-6 pb-8 max-w-3xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Log KBM (Kegiatan Belajar)</h1>
        <p className="text-slate-500 text-sm mt-1">Catat kehadiran siswa dan materi yang diajarkan setiap selesai sesi.</p>
      </header>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-6 py-4 rounded-xl flex items-center space-x-3 shadow-sm">
          <CheckCircle2 size={20} />
          <p className="text-sm font-medium">Log KBM berhasil disimpan dan diteruskan ke akademik & orang tua.</p>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center space-x-2">
          <ScrollText size={18} className="text-slate-400" />
          <h2 className="text-sm font-semibold text-slate-800">Form Laporan Kelas</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Pilih Kelas</label>
              <select className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all">
                <option>Calistung Reguler</option>
                <option>Pendampingan SD</option>
                <option>Privat</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Tanggal Pertemuan</label>
              <input type="date" required defaultValue={new Date().toISOString().split('T')[0]} className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Kehadiran Siswa</label>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              {loadingStudents ? (
                <p className="text-sm text-slate-400 text-center py-2">Memuat daftar siswa...</p>
              ) : students.length === 0 ? (
                <div className="text-center py-4">
                  <Users size={24} className="mx-auto text-slate-300 mb-2" />
                  <p className="text-sm text-slate-500">Belum ada siswa terdaftar.</p>
                  <p className="text-xs text-slate-400 mt-1">Daftarkan siswa terlebih dahulu melalui menu <strong>Registrasi Siswa</strong>.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {students.map(s => (
                    <div key={s.id} className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-medium text-slate-700">{s.fullName}</span>
                        <span className="text-xs text-slate-400 ml-2">{s.nis}</span>
                      </div>
                      <div className="flex space-x-2">
                        {['Hadir', 'Izin', 'Alpa'].map(status => (
                          <label key={status} className="flex items-center space-x-1.5 cursor-pointer">
                            <input
                              type="radio"
                              name={`att-${s.id}`}
                              value={status}
                              checked={attendance[s.id] === status}
                              onChange={() => handleAttChange(s.id, status)}
                              className={`w-4 h-4 focus:ring-blue-500 ${status === 'Alpa' ? 'text-rose-500' : 'text-blue-600'}`}
                            />
                            <span className="text-sm text-slate-600">{status}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Materi yang Diajarkan</label>
            <textarea required rows="3" className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" placeholder="Tuliskan pokok bahasan atau materi..." />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Catatan Tambahan / PR (Opsional)</label>
            <textarea rows="2" className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" placeholder="Misal: Kerjakan soal halaman 15..." />
          </div>

          <div className="pt-4 flex justify-end">
            <button type="submit" disabled={isSubmitting || students.length === 0} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg shadow-sm transition-colors flex items-center space-x-2">
              <ScrollText size={16} />
              <span>{isSubmitting ? "Menyimpan..." : "Kirim Laporan"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
