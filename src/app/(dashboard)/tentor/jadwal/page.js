"use client";

import { useState, useEffect } from "react";
import { CalendarDays, Clock, MapPin, Plus, Trash2, Edit2, X, Check } from "lucide-react";

export default function JadwalMengajar() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    className: "", level: "", day: "Senin", startTime: "15:30", endTime: "16:30"
  });

  useEffect(() => { fetchSchedules(); }, []);

  const fetchSchedules = async () => {
    try {
      const res = await fetch('/api/schedules');
      const data = await res.json();
      if (Array.isArray(data)) setSchedules(data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const resetForm = () => {
    setFormData({ className: "", level: "", day: "Senin", startTime: "15:30", endTime: "16:30" });
    setEditingId(null);
  };

  const openCreate = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEdit = (s) => {
    setFormData({
      className: s.className,
      level: s.level,
      day: s.day,
      startTime: formatTimeForInput(s.startTime),
      endTime: formatTimeForInput(s.endTime),
    });
    setEditingId(s.id);
    setIsModalOpen(true);
  };

  const formatTimeForInput = (timeStr) => {
    if (!timeStr) return "15:30";
    try {
      const d = new Date(timeStr);
      if (isNaN(d.getTime())) return timeStr;
      return d.toISOString().slice(11, 16);
    } catch { return "15:30"; }
  };

  const formatTimeDisplay = (timeStr) => {
    if (!timeStr) return "-";
    try {
      const d = new Date(timeStr);
      if (isNaN(d.getTime())) return timeStr;
      return d.toISOString().slice(11, 16);
    } catch { return timeStr; }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        const res = await fetch('/api/schedules', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingId, ...formData })
        });
        if (!res.ok) {
          const err = await res.json();
          alert(err.error || "Gagal update");
          return;
        }
      } else {
        const res = await fetch('/api/schedules', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        if (!res.ok) {
          const err = await res.json();
          alert(err.error || "Gagal menyimpan");
          return;
        }
      }
      setIsModalOpen(false);
      resetForm();
      fetchSchedules();
    } catch (e) { alert("Terjadi kesalahan"); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Hapus jadwal ini?")) return;
    try {
      await fetch(`/api/schedules?id=${id}`, { method: 'DELETE' });
      fetchSchedules();
    } catch (e) { alert("Gagal menghapus"); }
  };

  const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

  return (
    <div className="space-y-6 pb-8 max-w-4xl">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Jadwal Mengajar</h1>
          <p className="text-slate-500 text-sm mt-1">Kelola jadwal kelas mingguan Anda. Tambah, edit, atau hapus sesuai kebutuhan.</p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors flex items-center space-x-2"
        >
          <Plus size={16} />
          <span>Tambah Jadwal</span>
        </button>
      </header>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden min-h-[250px]">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CalendarDays size={18} className="text-slate-400" />
            <h2 className="text-sm font-semibold text-slate-800">Jadwal Aktif</h2>
          </div>
          <span className="text-xs font-medium text-slate-400">{schedules.length} jadwal terdaftar</span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-400">Memuat jadwal...</div>
        ) : schedules.length === 0 ? (
          <div className="p-10 text-center text-slate-500 text-sm">
            Belum ada jadwal. Klik tombol <strong>"Tambah Jadwal"</strong> untuk membuat jadwal kelas baru.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {schedules.map((s) => (
              <div key={s.id} className="p-5 px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50 transition-colors group">
                <div className="flex items-start space-x-4">
                  <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-xl flex flex-col items-center justify-center border border-blue-100 shrink-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider">{s.day?.slice(0, 3) || '?'}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{s.className}</h3>
                    <div className="flex items-center space-x-3 mt-1.5 text-xs text-slate-500 font-medium flex-wrap gap-y-1">
                      <span className="flex items-center space-x-1"><Clock size={14} /> <span>{formatTimeDisplay(s.startTime)} - {formatTimeDisplay(s.endTime)}</span></span>
                      {s.tentorName && s.tentorName !== '-' && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span>{s.tentorName}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2 self-start md:self-auto">
                  <span className={`inline-flex px-2.5 py-1 rounded-md text-[11px] font-semibold border ${s.status === 'terjadwal' ? 'bg-blue-50 text-blue-700 border-blue-200' : s.status === 'selesai' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                    {s.status}
                  </span>
                  <button onClick={() => openEdit(s)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors opacity-0 group-hover:opacity-100">
                    <Edit2 size={15} />
                  </button>
                  <button onClick={() => handleDelete(s.id)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors opacity-0 group-hover:opacity-100">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Tambah / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md shadow-xl overflow-hidden border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
              <h3 className="text-base font-semibold text-slate-900">{editingId ? "Edit Jadwal" : "Jadwal Baru"}</h3>
              <button onClick={() => { setIsModalOpen(false); resetForm(); }} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1.5 block">Nama Kelas</label>
                <input type="text" required value={formData.className} onChange={e => setFormData({...formData, className: e.target.value})} className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="Contoh: Calistung Reguler" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1.5 block">Level / Jenjang</label>
                  <select value={formData.level} onChange={e => setFormData({...formData, level: e.target.value})} className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                    <option value="">-- Pilih --</option>
                    <option>Calistung</option>
                    <option>SD Kelas 1-3</option>
                    <option>SD Kelas 4-6</option>
                    <option>Privat</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1.5 block">Hari</label>
                  <select value={formData.day} onChange={e => setFormData({...formData, day: e.target.value})} className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                    {days.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1.5 block">Jam Mulai</label>
                  <input type="time" required value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1.5 block">Jam Selesai</label>
                  <input type="time" required value={formData.endTime} onChange={e => setFormData({...formData, endTime: e.target.value})} className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
                </div>
              </div>
              <div className="pt-2">
                <button type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors flex items-center justify-center space-x-2">
                  <Check size={16} />
                  <span>{editingId ? "Simpan Perubahan" : "Tambah Jadwal"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
