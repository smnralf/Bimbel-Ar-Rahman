import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

// GET - Ambil semua jadwal
export async function GET() {
  try {
    const schedules = await prisma.schedule.findMany({
      orderBy: { date: 'asc' },
      include: {
        class: {
          include: {
            tentor: {
              include: { user: { select: { fullName: true } } }
            },
            _count: { select: { students: true } }
          }
        }
      }
    });

    const result = schedules.map(s => ({
      id: s.id,
      day: new Date(s.date).toLocaleDateString('id-ID', { weekday: 'long' }),
      date: s.date,
      startTime: s.startTime,
      endTime: s.endTime,
      status: s.status,
      className: s.class?.name || '-',
      level: s.class?.level || '-',
      tentorName: s.class?.tentor?.user?.fullName || '-',
      studentCount: s.class?._count?.students || 0,
      classId: s.classId,
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/schedules error:", error);
    return NextResponse.json({ error: "Gagal mengambil jadwal" }, { status: 500 });
  }
}

// POST - Buat jadwal baru (beserta Class otomatis jika belum ada)
export async function POST(req) {
  try {
    const body = await req.json();
    const { className, level, day, startTime, endTime, room } = body;

    if (!className || !day || !startTime || !endTime) {
      return NextResponse.json({ error: "className, day, startTime, endTime wajib diisi" }, { status: 400 });
    }

    // Cari / buat Class
    let kelas = await prisma.class.findFirst({ where: { name: className } });
    if (!kelas) {
      kelas = await prisma.class.create({
        data: { name: className, level: level || '-' }
      });
    }

    // Konversi hari ke tanggal terdekat
    const dayMap = { 'Senin': 1, 'Selasa': 2, 'Rabu': 3, 'Kamis': 4, 'Jumat': 5, 'Sabtu': 6, 'Minggu': 0 };
    const targetDay = dayMap[day];
    const now = new Date();
    const currentDay = now.getDay();
    let diff = targetDay - currentDay;
    if (diff < 0) diff += 7;
    const targetDate = new Date(now);
    targetDate.setDate(now.getDate() + diff);
    const dateStr = targetDate.toISOString().split('T')[0];

    const schedule = await prisma.schedule.create({
      data: {
        classId: kelas.id,
        date: new Date(dateStr),
        startTime: new Date(`1970-01-01T${startTime}:00.000Z`),
        endTime: new Date(`1970-01-01T${endTime}:00.000Z`),
        status: "terjadwal",
      }
    });

    return NextResponse.json(schedule, { status: 201 });
  } catch (error) {
    console.error("POST /api/schedules error:", error);
    return NextResponse.json({ error: "Gagal membuat jadwal" }, { status: 500 });
  }
}

// PUT - Update jadwal
export async function PUT(req) {
  try {
    const body = await req.json();
    const { id, className, level, day, startTime, endTime, status } = body;

    if (!id) {
      return NextResponse.json({ error: "id wajib diisi" }, { status: 400 });
    }

    const updateData = {};

    if (status) updateData.status = status;

    if (startTime) updateData.startTime = new Date(`1970-01-01T${startTime}:00.000Z`);
    if (endTime) updateData.endTime = new Date(`1970-01-01T${endTime}:00.000Z`);

    if (day) {
      const dayMap = { 'Senin': 1, 'Selasa': 2, 'Rabu': 3, 'Kamis': 4, 'Jumat': 5, 'Sabtu': 6, 'Minggu': 0 };
      const targetDay = dayMap[day];
      const now = new Date();
      const currentDay = now.getDay();
      let diff = targetDay - currentDay;
      if (diff < 0) diff += 7;
      const targetDate = new Date(now);
      targetDate.setDate(now.getDate() + diff);
      updateData.date = new Date(targetDate.toISOString().split('T')[0]);
    }

    // Update class name jika berubah
    if (className) {
      const existing = await prisma.schedule.findUnique({ where: { id } });
      if (existing) {
        await prisma.class.update({
          where: { id: existing.classId },
          data: { name: className, ...(level ? { level } : {}) }
        });
      }
    }

    const schedule = await prisma.schedule.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(schedule);
  } catch (error) {
    console.error("PUT /api/schedules error:", error);
    return NextResponse.json({ error: "Gagal update jadwal" }, { status: 500 });
  }
}

// DELETE - Hapus jadwal
export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    
    if (!id) return NextResponse.json({ error: "id diperlukan" }, { status: 400 });

    await prisma.schedule.delete({ where: { id } });
    return NextResponse.json({ message: "Jadwal berhasil dihapus" });
  } catch (error) {
    console.error("DELETE /api/schedules error:", error);
    return NextResponse.json({ error: "Gagal menghapus jadwal" }, { status: 500 });
  }
}
