import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const items = await prisma.inventory.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(items);
  } catch (error) {
    return NextResponse.json({ error: "Gagal mengambil data inventaris" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const newItem = await prisma.inventory.create({
      data: {
        itemName: body.itemName,
        quantity: parseInt(body.quantity),
        condition: body.condition || "Baik",
        location: body.location || "Gudang Utama",
      }
    });
    return NextResponse.json(newItem, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Gagal menambahkan barang" }, { status: 500 });
  }
}
