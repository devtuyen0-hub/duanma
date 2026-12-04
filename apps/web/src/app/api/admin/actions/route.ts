import { NextResponse } from "next/server";
import { getServerSession } from "@/server/auth";
import { runAdminActionInDb, runDbTransaction } from "@/server/db";

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Chỉ tài khoản ADMIN mới được thực hiện thao tác đối soát." },
      { status: 403 }
    );
  }

  let body: {
    action?:
      | "MANUAL_APPROVE_ORDER"
      | "RESEND_ORDER_MAIL"
      | "COMPENSATE_USER"
      | "RESOLVE_TICKET"
      | "REJECT_TICKET"
      | "TOGGLE_GIFTCODE";
    orderCode?: string;
    ticketId?: string;
    targetUserId?: string;
    targetEmail?: string;
    coins?: number;
    diamonds?: number;
    giftCode?: string;
    note?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Payload hành động Admin không hợp lệ." },
      { status: 400 }
    );
  }

  if (!body.action) {
    return NextResponse.json(
      { error: "Thiếu tên action." },
      { status: 400 }
    );
  }

  const result = await runDbTransaction((db) =>
    runAdminActionInDb(db, {
      adminEmail: session.email,
      action: body.action!,
      orderCode: body.orderCode,
      ticketId: body.ticketId,
      targetUserId: body.targetUserId,
      targetEmail: body.targetEmail,
      coins: body.coins,
      diamonds: body.diamonds,
      giftCode: body.giftCode,
      note: body.note,
    })
  );

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, message: result.message });
}
