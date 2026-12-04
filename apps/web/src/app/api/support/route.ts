import type { SupportTicketRecord } from "@mochimate/shared";
import { NextResponse } from "next/server";
import { getServerSession } from "@/server/auth";
import { readDbSnapshot, runDbTransaction } from "@/server/db";

export async function GET() {
  const session = await getServerSession();
  const effectiveUserId = session?.userId ?? "user-demo-mochimate";
  const db = await readDbSnapshot();
  const tickets = db.tickets.filter((t) => t.userId === effectiveUserId);
  return NextResponse.json({ tickets, userId: effectiveUserId });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  const effectiveUserId = session?.userId ?? "user-demo-mochimate";
  const effectiveEmail = session?.email ?? "demo@mochimate.app";

  let body: {
    orderCode?: string;
    category?: SupportTicketRecord["category"];
    subject?: string;
    message?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Payload gửi hỗ trợ không hợp lệ." },
      { status: 400 }
    );
  }

  if (!body.subject?.trim() || !body.message?.trim()) {
    return NextResponse.json(
      { error: "Vui lòng nhập đầy đủ Tiêu đề và Nội dung hỗ trợ." },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const ticket: SupportTicketRecord = {
    id: `tkt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId: effectiveUserId,
    userEmail: effectiveEmail,
    orderCode: body.orderCode?.trim() || null,
    category: body.category ?? "TOPUP_MISSING",
    subject: body.subject.trim().slice(0, 120),
    message: body.message.trim().slice(0, 1000),
    status: "OPEN",
    adminNote: null,
    createdAt: now,
    updatedAt: now,
  };

  await runDbTransaction((db) => {
    db.tickets.unshift(ticket);
  });

  return NextResponse.json({ ok: true, ticket }, { status: 201 });
}
