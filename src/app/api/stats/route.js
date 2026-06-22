import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const [studentCount, tentorCount, transactions] = await Promise.all([
      prisma.student.count({ where: { status: "aktif" } }),
      prisma.user.count({ where: { role: "TENTOR" } }),
      prisma.transaction.findMany({ orderBy: { date: 'asc' } }),
    ]);

    // Hitung pemasukan bulan ini
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlyTx = transactions.filter(t => new Date(t.date) >= startOfMonth && t.type === "PEMASUKAN");
    const monthlyIncome = monthlyTx.reduce((sum, t) => sum + t.amount, 0);

    // Buat template 6 bulan terakhir agar grafik selalu memiliki bentuk curve yang bagus
    // meskipun datanya kosong
    const chartDataMap = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = d.toLocaleString('id-ID', { month: 'short' });
      chartDataMap[monthName] = { name: monthName, Pemasukan: 0, Pengeluaran: 0 };
    }

    // Isi template dengan data asli dari database
    if (transactions.length > 0) {
      transactions.forEach(t => {
        const monthName = new Date(t.date).toLocaleString('id-ID', { month: 'short' });
        // Jika transaksi ada di dalam 6 bulan terakhir, tambahkan
        if (chartDataMap[monthName]) {
          if (t.type === "PEMASUKAN") chartDataMap[monthName].Pemasukan += t.amount;
          if (t.type === "PENGELUARAN") chartDataMap[monthName].Pengeluaran += t.amount;
        }
      });
    }

    return NextResponse.json({
      chartData: Object.values(chartDataMap),
      activeStudents: studentCount || 0,
      activeTentors: tentorCount || 0,
      monthlyIncome: monthlyIncome.toLocaleString('id-ID'),
    });
  } catch (error) {
    console.error("GET /api/stats error:", error);
    return NextResponse.json({ error: "Gagal mengambil statistik" }, { status: 500 });
  }
}
