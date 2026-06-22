import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const generateProgressReportPDF = (student, progressData) => {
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
    doc.text("Laporan Perkembangan Belajar Siswa (Progress Report)", 14, 28);
    doc.text("Jl. Pendidikan No. 123 | Telp: 0812-3456-7890", 14, 33);
    
    // Garis pemisah kop
    doc.setDrawColor(226, 232, 240); // Slate-200
    doc.setLineWidth(0.5);
    doc.line(14, 38, 196, 38);

    // --- BIODATA SISWA ---
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42); // Slate-900
    doc.text("BIODATA SISWA", 14, 48);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    
    doc.text(`Nama Lengkap   : ${student.fullName}`, 14, 55);
    doc.text(`Nomor Induk    : ${student.nis}`, 14, 61);
    doc.text(`Asal Sekolah   : ${student.originSchool || '-'} (Kelas ${student.gradeLevel || '-'})`, 14, 67);
    doc.text(`Program Bimbel : ${student.program || '-'}`, 14, 73);

    // --- TABEL HISTORI KBM (1 BULAN TERAKHIR) ---
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text("LOG KEGIATAN BELAJAR MENGAJAR (1 BULAN TERAKHIR)", 14, 88);

    const tableColumn = ["Tanggal", "Kehadiran", "Materi yang Diajarkan", "Evaluasi / Catatan Tentor"];
    const rows = progressData.map(item => [
      new Date(item.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      item.attendanceStatus,
      item.materialTaught || "-",
      item.tentorNotes || "-"
    ]);

    if (rows.length === 0) {
      doc.setFontSize(10);
      doc.setFont("helvetica", "italic");
      doc.setTextColor(100, 116, 139);
      doc.text("Tidak ada catatan pertemuan dalam 1 bulan terakhir.", 14, 98);
    } else {
      autoTable(doc, {
        startY: 93,
        head: [tableColumn],
        body: rows,
        theme: 'grid',
        headStyles: { fillColor: [37, 99, 235], textColor: 255, fontSize: 9 },
        bodyStyles: { fontSize: 9, textColor: [71, 85, 105] },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        columnStyles: {
          0: { cellWidth: 25 },
          1: { cellWidth: 20 },
          2: { cellWidth: 50 },
          3: { cellWidth: 'auto' },
        },
        didParseCell: function(data) {
          if (data.section === 'body' && data.column.index === 1) {
            const status = data.cell.raw.toLowerCase();
            if (status === 'hadir') data.cell.styles.textColor = [16, 185, 129];
            else if (status === 'izin') data.cell.styles.textColor = [245, 158, 11];
            else data.cell.styles.textColor = [244, 63, 94]; // sakit, alpa
          }
        }
      });
    }

    // --- TANDA TANGAN ---
    const finalY = rows.length > 0 ? doc.lastAutoTable.finalY + 25 : 120;
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    
    doc.text("Mengetahui,", 150, finalY);
    doc.text("Tentor Pengajar", 150, finalY + 5);
    
    doc.line(150, finalY + 25, 190, finalY + 25);
    doc.text("Bimbel Ar Rohman", 150, finalY + 30);

    // --- SAVE PDF ---
    doc.save(`Laporan_Progress_${student.fullName.replace(/\s+/g, '_')}.pdf`);
    return true;
  } catch (err) {
    console.error(err);
    throw err;
  }
};
