"use client";

import { useState, useEffect } from "react";
import { Plus, Wallet, ArrowDownRight, ArrowUpRight, CircleDollarSign, Pencil, Trash2 } from "lucide-react";

export default function NeracaKeuangan() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    type: "PEMASUKAN", category: "SPP", amount: "", description: "", date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/transactions');
      const data = await res.json();
      if (Array.isArray(data)) setTransactions(data);
      else setTransactions([]);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setIsEditMode(false);
    setEditId(null);
    setFormData({ type: "PEMASUKAN", category: "SPP", amount: "", description: "", date: new Date().toISOString().split('T')[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = isEditMode ? `/api/transactions/${editId}` : '/api/transactions';
      const method = isEditMode ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        closeModal();
        fetchData();
      } else {
        const err = await res.json();
        alert(err.error || "Gagal menyimpan");
      }
    } catch (e) { alert("Gagal menyimpan transaksi"); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Apakah Anda yakin ingin menghapus transaksi ini?")) return;
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        fetchData();
      } else {
        const err = await res.json();
        alert(err.error || "Gagal menghapus");
      }
    } catch (e) { alert("Gagal menghapus transaksi"); }
  };

  const handleEditClick = (t) => {
    setFormData({
      type: t.type,
      category: t.category,
      amount: t.amount,
      description: t.description || "",
      date: new Date(t.date).toISOString().split('T')[0]
    });
    setEditId(t.id);
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const totalPemasukan = transactions.filter(t => t.type === "PEMASUKAN").reduce((acc, curr) => acc + curr.amount, 0);
  const totalPengeluaran = transactions.filter(t => t.type === "PENGELUARAN").reduce((acc, curr) => acc + curr.amount, 0);
  const saldoBersih = totalPemasukan - totalPengeluaran;

  return (
    <div className="space-y-6 pb-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Manajemen Keuangan</h1>
          <p className="text-slate-500 text-sm mt-1">Catat dan pantau arus kas operasional Bimbel.</p>
        </div>
        <button
          onClick={() => { closeModal(); setIsModalOpen(true); }}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors flex items-center space-x-2"
        >
          <Plus size={16} />
          <span>Transaksi Baru</span>
        </button>
      </header>

      {/* Kartu Saldo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Total Pemasukan</p>
            <p className="text-2xl font-semibold text-slate-900 mt-1">Rp {totalPemasukan.toLocaleString('id-ID')}</p>
          </div>
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
            <ArrowUpRight size={20} />
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Total Pengeluaran</p>
            <p className="text-2xl font-semibold text-slate-900 mt-1">Rp {totalPengeluaran.toLocaleString('id-ID')}</p>
          </div>
          <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
            <ArrowDownRight size={20} />
          </div>
        </div>
        <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-400">Saldo Bersih (Laba)</p>
            <p className="text-2xl font-semibold text-white mt-1">Rp {saldoBersih.toLocaleString('id-ID')}</p>
          </div>
          <div className="p-2 bg-slate-800 text-blue-400 rounded-lg border border-slate-700">
            <CircleDollarSign size={20} />
          </div>
        </div>
      </div>

      {/* Tabel Riwayat */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden min-h-[300px]">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center space-x-2">
          <Wallet size={18} className="text-slate-400" />
          <h2 className="text-sm font-semibold text-slate-800">Riwayat Transaksi</h2>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-400">Memuat data...</div>
          ) : transactions.length === 0 ? (
            <div className="p-10 text-center text-slate-500 text-sm">
              Belum ada transaksi tercatat.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-white text-slate-500">
                  <th className="py-3 px-6 font-medium">Tanggal</th>
                  <th className="py-3 px-6 font-medium">Kategori</th>
                  <th className="py-3 px-6 font-medium">Deskripsi</th>
                  <th className="py-3 px-6 font-medium">Tipe</th>
                  <th className="py-3 px-6 font-medium text-right">Nominal</th>
                  <th className="py-3 px-6 font-medium text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-6 text-slate-600">{new Date(t.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                    <td className="py-3 px-6 font-medium text-slate-900">{t.category}</td>
                    <td className="py-3 px-6 text-slate-500">{t.description || '-'}</td>
                    <td className="py-3 px-6">
                      <span className={`inline-flex px-2 py-1 rounded-md text-[11px] font-semibold tracking-wide ${t.type === 'PEMASUKAN' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                        {t.type}
                      </span>
                    </td>
                    <td className={`py-3 px-6 text-right font-medium ${t.type === 'PEMASUKAN' ? 'text-emerald-600' : 'text-slate-900'}`}>
                      {t.type === 'PEMASUKAN' ? '+' : '-'} Rp {t.amount.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3 px-6 text-center">
                      <div className="flex items-center justify-center space-x-3">
                        <button onClick={() => handleEditClick(t)} className="text-slate-400 hover:text-blue-600 transition-colors" title="Edit">
                          <Pencil size={16} />
                        </button>
                        <button onClick={() => handleDelete(t.id)} className="text-slate-400 hover:text-rose-600 transition-colors" title="Hapus">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md shadow-xl overflow-hidden border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
              <h3 className="text-base font-semibold text-slate-900">{isEditMode ? "Edit Transaksi" : "Catat Transaksi Baru"}</h3>
              <button type="button" onClick={closeModal} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1.5 block">Tipe</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                    <option value="PEMASUKAN">Pemasukan</option>
                    <option value="PENGELUARAN">Pengeluaran</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1.5 block">Kategori</label>
                  <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                    <option>SPP</option>
                    <option>Pendaftaran</option>
                    <option>Modul</option>
                    <option>Gaji Tentor</option>
                    <option>Operasional</option>
                    <option>Lainnya</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1.5 block">Nominal (Rp)</label>
                <input type="number" min="1" required value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="150000" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1.5 block">Tanggal</label>
                <input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1.5 block">Deskripsi</label>
                <input type="text" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="Catatan opsional..." />
              </div>
              <div className="pt-2">
                <button type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors">
                  {isEditMode ? "Update Transaksi" : "Simpan Transaksi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
