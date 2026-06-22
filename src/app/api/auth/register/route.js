import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";
import bcrypt from "bcrypt";

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function POST(request) {
  try {
    const body = await request.json();
    const { fullName, email, password, role } = body;

    if (!fullName || !email || !password || !role) {
      return NextResponse.json({ error: "Semua kolom wajib diisi" }, { status: 400 });
    }

    if (role !== "TENTOR" && role !== "PARENT") {
      return NextResponse.json({ error: "Role tidak valid" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        fullName,
        role,
        ...(role === "TENTOR" ? {
          tentorProfile: { create: { status: "aktif" } }
        } : {
          parentProfile: { create: {} }
        })
      }
    });

    return NextResponse.json({ message: "Registrasi berhasil", id: user.id }, { status: 201 });
  } catch (error) {
    console.error("POST /api/auth/register error:", error);
    if (error.code === 'P2002') {
      return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 409 });
    }
    return NextResponse.json({ error: "Gagal melakukan registrasi" }, { status: 500 });
  }
}
