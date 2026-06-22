import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";

const prisma = new PrismaClient();

export async function GET(request, { params }) {
  try {
    const { id } = params;

    // Hitung tanggal 1 bulan yang lalu
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    const attendances = await prisma.attendance.findMany({
      where: {
        studentId: id,
        schedule: {
          date: {
            gte: oneMonthAgo
          }
        }
      },
      include: {
        schedule: {
          include: {
            logKbm: true
          }
        }
      },
      orderBy: {
        schedule: {
          date: 'desc'
        }
      }
    });

    const progressData = attendances.map(att => ({
      date: att.schedule.date,
      attendanceStatus: att.status,
      materialTaught: att.schedule.logKbm ? att.schedule.logKbm.materialTaught : "-",
      tentorNotes: att.schedule.logKbm ? att.schedule.logKbm.tentorNotes : "-",
    }));

    return NextResponse.json(progressData);
  } catch (error) {
    console.error(`GET /api/students/${params?.id}/progress error:`, error);
    return NextResponse.json({ error: "Gagal mengambil data progress siswa" }, { status: 500 });
  }
}
