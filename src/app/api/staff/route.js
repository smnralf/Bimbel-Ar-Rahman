import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";
import bcrypt from "bcrypt";

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      where: { role: { in: ["TENTOR", "OWNER"] } },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        createdAt: true,
        tentorProfile: {
          select: {
            specialization: true,
            status: true,
            classes: { select: { id: true } },
          }
        }
      },
      orderBy: { fullName: 'asc' }
    });

    const staff = users.map(u => ({
      id: u.id,
      name: u.fullName,
      email: u.email,
      role: u.role === "OWNER" ? "Owner" : "Tentor",
      status: u.tentorProfile?.status || "aktif",
      specialization: u.tentorProfile?.specialization || "-",
      activeClasses: u.tentorProfile?.classes?.length || 0,
      joinDate: new Date(u.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
    }));

    return NextResponse.json(staff);
  } catch (error) {
    console.error("GET /api/staff error:", error);
    return NextResponse.json({ error: "Gagal mengambil data pegawai" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const hashedPassword = await bcrypt.hash(body.password || "123456", 10);

    const user = await prisma.user.create({
      data: {
        email: body.email,
        password: hashedPassword,
        fullName: body.fullName,
        role: "TENTOR",
        tentorProfile: {
          create: {
            specialization: body.specialization || null,
            status: "aktif",
          }
        }
      }
    });

    return NextResponse.json({ id: user.id, name: user.fullName }, { status: 201 });
  } catch (error) {
    console.error("POST /api/staff error:", error);
    if (error.code === 'P2002') {
      return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 409 });
    }
    return NextResponse.json({ error: "Gagal menambah pegawai" }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: "id wajib diisi" }, { status: 400 });
    }

    await prisma.user.delete({
      where: { id }
    });

    return NextResponse.json({ message: "Staff berhasil dihapus" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/staff error:", error);
    return NextResponse.json({ error: "Gagal menghapus pegawai" }, { status: 500 });
  }
}
