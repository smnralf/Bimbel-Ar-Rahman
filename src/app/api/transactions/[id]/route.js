import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";

const prisma = new PrismaClient();

export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();

    const updatedTx = await prisma.transaction.update({
      where: { id },
      data: {
        type: body.type,
        category: body.category,
        amount: parseInt(body.amount),
        description: body.description || "",
        date: new Date(body.date),
      }
    });

    return NextResponse.json(updatedTx, { status: 200 });
  } catch (error) {
    console.error(`PUT /api/transactions/${params?.id} error:`, error);
    return NextResponse.json({ error: "Gagal mengupdate transaksi" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;

    await prisma.transaction.delete({
      where: { id }
    });

    return NextResponse.json({ message: "Transaksi berhasil dihapus" }, { status: 200 });
  } catch (error) {
    console.error(`DELETE /api/transactions/${params?.id} error:`, error);
    return NextResponse.json({ error: "Gagal menghapus transaksi" }, { status: 500 });
  }
}
