import { NextResponse } from "next/server";
import { getServerSession } from "@/server/auth";
import { readDbSnapshot } from "@/server/db";

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Yêu cầu quyền ADMIN để truy cập Backoffice." },
      { status: 403 }
    );
  }

  const db = await readDbSnapshot();
  const totalRevenueVnd = db.orders
    .filter((o) => o.status !== "PENDING" && o.status !== "FAILED")
    .reduce((acc, o) => acc + o.amountVnd, 0);

  return NextResponse.json({
    adminEmail: session.email,
    stats: {
      totalOrders: db.orders.length,
      pendingOrders: db.orders.filter((o) => o.status === "PENDING").length,
      openTickets: db.tickets.filter((t) => t.status === "OPEN").length,
      totalRevenueVnd,
    },
    orders: db.orders,
    tickets: db.tickets,
    giftCodes: db.giftCodes,
    auditLogs: db.auditLogs,
    mailsCount: db.mails.length,
  });
}
