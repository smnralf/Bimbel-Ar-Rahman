"use client";

import { useState, useEffect } from "react";
import { FileBarChart, Calendar, Download } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function LaporanPDF() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    fetch('/api/transactions')
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setTransactions(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // Filter transaksi berdasarkan bulan
  const filteredData = transactions.filter(t => t.date && t.date.startsWith(selectedMonth));
  
  const totalIn = filteredData.filter(t => t.type === 'PEMASUKAN').reduce((acc, curr) => acc + curr.amount, 0);
  const totalOut = filteredData.filter(t => t.type === 'PENGELUARAN').reduce((acc, curr) => acc + curr.amount, 0);
  const netSaldo = totalIn - totalOut;

  const generatePDF = () => {
    setIsGenerating(true);
    
    setTimeout(() => {
      try {
        const doc = new jsPDF();
        
        // --- KOP SURAT ---
        doc.setFontSize(22);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(37, 99, 235); // Blue-600
        doc.text("BIMBEL AR ROHMAN", 14, 22);
        
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 116, 139); // Slate-500
        doc.text("Pusat Bimbingan Belajar Berkualitas dan Terpadu", 14, 28);
        doc.text("Jl. Pendidikan No. 123, Kota Cerdas | Telp: 0812-3456-7890", 14, 33);
        
        // Garis pemisah kop
        doc.setDrawColor(226, 232, 240); // Slate-200
        doc.setLineWidth(0.5);
        doc.line(14, 38, 196, 38);

        // --- JUDUL LAPORAN ---
        const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
        const [y, m] = selectedMonth.split('-');
        const monthString = `${monthNames[parseInt(m) - 1]} ${y}`;

        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(15, 23, 42); // Slate-900
        doc.text(`LAPORAN KEUANGAN DAN OPERASIONAL`, 14, 48);
        
        doc.setFontSize(11);
        doc.setFont("helvetica", "normal");
        doc.text(`Periode: ${monthString}`, 14, 54);
        
        // --- RINGKASAN ---
        doc.setFillColor(248, 250, 252); // Slate-50
        doc.rect(14, 60, 182, 25, 'F');
        
        doc.setFontSize(10);
        doc.setTextColor(71, 85, 105);
        doc.text("Total Pemasukan", 20, 68);
        doc.text("Total Pengeluaran", 80, 68);
        doc.text("Saldo Bersih", 140, 68);
        
        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(16, 185, 129); // Emerald-500
        doc.text(`Rp ${totalIn.toLocaleString('id-ID')}`, 20, 76);
        
        doc.setTextColor(244, 63, 94); // Rose-500
        doc.text(`Rp ${totalOut.toLocaleString('id-ID')}`, 80, 76);
        
        doc.setTextColor(15, 23, 42); // Slate-900
        doc.text(`Rp ${netSaldo.toLocaleString('id-ID')}`, 140, 76);

        // --- TABEL TRANSAKSI ---
        const tableColumn = ["Tanggal", "Kategori", "Tipe", "Keterangan", "Nominal (Rp)"];
        const tableRows = [];

        filteredData.forEach(t => {
          const tDate = new Date(t.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
          const tData = [
            tDate,
            t.category,
            t.type === 'PEMASUKAN' ? 'Masuk' : 'Keluar',
            t.description || '-',
            t.amount.toLocaleString('id-ID')
          ];
          tableRows.push(tData);
        });

        autoTable(doc, {
          startY: 95,
          head: [tableColumn],
          body: tableRows,
          theme: 'grid',
          headStyles: { fillColor: [37, 99, 235], textColor: 255, fontSize: 9 },
          bodyStyles: { fontSize: 9, textColor: [71, 85, 105] },
          alternateRowStyles: { fillColor: [248, 250, 252] },
          columnStyles: {
            0: { cellWidth: 25 },
            1: { cellWidth: 35 },
            2: { cellWidth: 20 },
            3: { cellWidth: 'auto' },
            4: { cellWidth: 35, halign: 'right' },
          },
          didParseCell: function(data) {
            if (data.section === 'body' && data.column.index === 2) {
              if (data.cell.raw === 'Masuk') data.cell.styles.textColor = [16, 185, 129];
              else data.cell.styles.textColor = [244, 63, 94];
            }
          }
        });

        // --- TANDA TANGAN ---
        const finalY = doc.lastAutoTable.finalY + 30;
        doc.setFontSize(10);
        doc.setTextColor(15, 23, 42);
        doc.text("Mengetahui,", 150, finalY);
        doc.text("Pemilik Bimbel", 150, finalY + 5);
        
        doc.line(150, finalY + 25, 190, finalY + 25);
        doc.text("Admin / Owner", 150, finalY + 30);

        // --- SAVE PDF ---
        doc.save(`Laporan_Bimbel_${selectedMonth}.pdf`);
        setIsGenerating(false);
      } catch (err) {
        console.error(err);
        alert("Gagal menghasilkan PDF. Pastikan module jspdf sudah terinstall.");
        setIsGenerating(false);
      }
    }, 500);
  };

  return (
    <div className="space-y-6 pb-8 max-w-4xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Cetak Laporan PDF</h1>
        <p className="text-slate-500 text-sm mt-1">Hasilkan laporan mutasi keuangan dan operasional bulanan secara instan.</p>
      </header>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center space-x-2">
          <FileBarChart size={18} className="text-slate-400" />
          <h2 className="text-sm font-semibold text-slate-800">Filter Laporan</h2>
        </div>
        
        <div className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-end gap-6">
            <div className="flex-1 max-w-xs">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Pilih Bulan & Tahun</label>
              <div className="relative">
                <Calendar size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="month" 
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                />
              </div>
            </div>
            <button 
              onClick={generatePDF}
              disabled={isGenerating || loading || filteredData.length === 0}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg shadow-sm transition-colors flex items-center space-x-2 justify-center"
            >
              <Download size={16} />
              <span>{isGenerating ? "Memproses PDF..." : "Generate PDF"}</span>
            </button>
          </div>

          <hr className="my-8 border-slate-100" />

          {/* Pratinjau Singkat */}
          <div>
            <h3 className="text-sm font-semibold text-slate-800 mb-4">Pratinjau Data Laporan ({selectedMonth})</h3>
            {loading ? (
              <p className="text-sm text-slate-400">Loading data...</p>
            ) : filteredData.length === 0 ? (
              <div className="p-6 bg-slate-50 border border-slate-200 rounded-lg text-center">
                <p className="text-slate-500 text-sm">Tidak ada transaksi keuangan pada bulan ini.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Pemasukan</p>
                  <p className="text-xl font-bold text-emerald-600 mt-1">Rp {totalIn.toLocaleString('id-ID')}</p>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Pengeluaran</p>
                  <p className="text-xl font-bold text-rose-600 mt-1">Rp {totalOut.toLocaleString('id-ID')}</p>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Data</p>
                  <p className="text-xl font-bold text-slate-900 mt-1">{filteredData.length} Transaksi</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
