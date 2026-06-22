"use client";

import { useState, useEffect } from "react";
import { UserPlus, Users, BadgeCheck, Mail, Trash2, KeyRound } from "lucide-react";

export default function DataHR() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ fullName: "", email: "", password: "123456", specialization: "" });

  useEffect(() => { fetchStaff(); }, []);

  const fetchStaff = async () => {
    try {
      const res = await fetch('/api/staff');
      const data = await res.json();
      if (Array.isArray(data)) setStaff(data);
      else setStaff([]);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setIsModalOpen(false);
        setFormData({ fullName: "", email: "", password: "123456", specialization: "" });
        fetchStaff();
      } else {
        const err = await res.json();
        alert(err.error || "Gagal menyimpan");
      }
    } catch (e) { alert("Gagal menambah pegawai"); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Hapus pegawai ini secara permanen?")) return;
    try {
      const res = await fetch(`/api/staff?id=${id}`, { method: 'DELETE' });
      if (res.ok) fetchStaff();
      else alert("Gagal menghapus pegawai");
    } catch (e) { alert("Terjadi kesalahan sistem"); }
  };

  const handleResetPassword = async (id) => {
    if (!confirm("Reset password akun ini menjadi '123456'?")) return;
    try {
      const res = await fetch('/api/staff/reset', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) alert("Password berhasil di-reset menjadi 123456");
      else alert("Gagal me-reset password");
    } catch (e) { alert("Terjadi kesalahan sistem"); }
  };

  return (
    <div className="space-y-6 pb-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Data Staff & HR</h1>
          <p className="text-slate-500 text-sm mt-1">Manajemen profil pengajar dan hak akses pengguna.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors flex items-center space-x-2"
        >
          <UserPlus size={16} />
          <span>Tambah Staff</span>
        </button>
      </header>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center border border-slate-200">
            <Users size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Staff</p>
            <p className="text-2xl font-bold text-slate-900 mt-0.5">{loading ? '...' : staff.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
            <BadgeCheck size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tentor Aktif</p>
            <p className="text-2xl font-bold text-slate-900 mt-0.5">{loading ? '...' : staff.filter(s => s.role === 'Tentor').length}</p>
          </div>
        </div>
      </div>

      {/* Tabel HR */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden min-h-[300px]">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center space-x-2">
          <Users size={18} className="text-slate-400" />
          <h2 className="text-sm font-semibold text-slate-800">Direktori Karyawan</h2>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-400">Loading data...</div>
          ) : staff.length === 0 ? (
            <div className="p-10 text-center text-slate-500 text-sm">Belum ada data pegawai.</div>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-white text-slate-500">
                  <th className="py-3 px-6 font-medium">Nama Lengkap</th>
                  <th className="py-3 px-6 font-medium">Kontak</th>
                  <th className="py-3 px-6 font-medium">Role</th>
                  <th className="py-3 px-6 font-medium">Spesialisasi</th>
                  <th className="py-3 px-6 font-medium">Status</th>
                  <th className="py-3 px-6 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {staff.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                          {p.name.charAt(0)}
                        </div>
                        <span className="font-medium text-slate-900">{p.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-6 text-slate-600 flex items-center space-x-2">
                      <Mail size={14} className="text-slate-400" />
                      <span>{p.email}</span>
                    </td>
                    <td className="py-3 px-6">
                      <span className={`inline-flex px-2 py-1 rounded-md text-[11px] font-semibold tracking-wide border ${p.role === 'Owner' ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                        {p.role}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-slate-600">{p.specialization}</td>
                    <td className="py-3 px-6">
                      <span className={`inline-flex px-2 py-1 rounded-md text-[11px] font-semibold tracking-wide border ${p.status === 'aktif' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-right">
                      {p.role !== 'Owner' && (
                        <div className="flex items-center justify-end space-x-2">
                          <button onClick={() => handleResetPassword(p.userId || p.id)} title="Reset Password ke 123456" className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors">
                            <KeyRound size={16} />
                          </button>
                          <button onClick={() => handleDelete(p.id)} title="Hapus Staff" className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal Form Tambah Pegawai */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md shadow-xl overflow-hidden border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
              <h3 className="text-base font-semibold text-slate-900">Registrasi Staff Baru</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1.5 block">Nama Lengkap</label>
                <input type="text" required value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="John Doe" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1.5 block">Email Akun</label>
                <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="john@example.com" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1.5 block">Default Password</label>
                <input type="text" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1.5 block">Spesialisasi Mengajar (Jika Tentor)</label>
                <select value={formData.specialization} onChange={e => setFormData({...formData, specialization: e.target.value})} className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                  <option value="">-- Pilih --</option>
                  <option>Calistung</option>
                  <option>SD Kelas 1-3</option>
                  <option>SD Kelas 4-6</option>
                  <option>Semua Jenjang</option>
                </select>
              </div>
              <div className="pt-2">
                <button type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors">
                  Daftarkan Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
