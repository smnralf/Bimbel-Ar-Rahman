import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const students = await prisma.student.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        parent: { include: { user: { select: { fullName: true } } } }
      }
    });
    return NextResponse.json(students);
  } catch (error) {
    console.error("GET /api/students error:", error);
    return NextResponse.json({ error: "Gagal mengambil data siswa" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const student = await prisma.student.create({
      data: {
        nis: body.nis,
        fullName: body.fullName,
        originSchool: body.originSchool || null,
        gradeLevel: body.gradeLevel || null,
        program: body.program,
        classType: body.classType,
        frequency: parseInt(body.frequency),
        monthlyFee: parseInt(body.monthlyFee),
        registrationPaid: body.registrationPaid || false,
        modulePaid: body.modulePaid || false,
        status: "aktif",
      }
    });
    return NextResponse.json(student, { status: 201 });
  } catch (error) {
    console.error("POST /api/students error:", error);
    if (error.code === 'P2002') {
      return NextResponse.json({ error: "NIS sudah terdaftar" }, { status: 409 });
    }
    return NextResponse.json({ error: "Gagal mendaftarkan siswa" }, { status: 500 });
  }
}
