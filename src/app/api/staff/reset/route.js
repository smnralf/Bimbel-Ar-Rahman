import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";
import bcrypt from "bcrypt";

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

export async function PUT(request) {
  try {
    const body = await request.json();
    const { id } = body; // User ID

    if (!id) {
      return NextResponse.json({ error: "ID user wajib disertakan" }, { status: 400 });
    }

    // Hash password default: 123456
    const defaultPassword = "123456";
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    await prisma.user.update({
      where: { id },
      data: { password: hashedPassword }
    });

    return NextResponse.json({ message: "Password berhasil di-reset menjadi 123456" });
  } catch (error) {
    console.error("PUT /api/staff/reset error:", error);
    return NextResponse.json({ error: "Gagal me-reset password" }, { status: 500 });
  }
}
