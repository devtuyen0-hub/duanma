import { TOPUP_PACKAGES } from "@mochimate/shared";
import { NextResponse } from "next/server";
import { getServerSession } from "@/server/auth";
import { signPayosWebhook } from "@/server/crypto";
import { createOrderInDb, readDbSnapshot, runDbTransaction } from "@/server/db";
import { getBackendCapabilities } from "@/server/supabase";

export async function GET() {
  const session = await getServerSession();
  const effectiveUserId = session?.userId ?? "user-demo-mochimate";
  const db = await readDbSnapshot();
  const orders = db.orders.filter((o) => o.userId === effectiveUserId);

  return NextResponse.json({
    orders,
    packages: TOPUP_PACKAGES,
    userId: effectiveUserId,
    authenticated: Boolean(session),
  });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  const effectiveUserId = session?.userId ?? "user-demo-mochimate";
  const effectiveEmail = session?.email ?? "demo@mochimate.app";
  const capabilities = getBackendCapabilities();

  let body: { packageId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Payload tạo đơn không hợp lệ." },
      { status: 400 }
    );
  }

  if (!body.packageId) {
    return NextResponse.json(
      { error: "Thiếu packageId để tạo đơn." },
      { status: 400 }
    );
  }

  const created = await runDbTransaction((db) =>
    createOrderInDb(db, {
      userId: effectiveUserId,
      userEmail: effectiveEmail,
      packageId: body.packageId!,
    })
  );

  if (!created.ok) {
    return NextResponse.json({ error: created.error }, { status: 400 });
  }

  const order = created.order;
  const bankBin = process.env.PAYOS_BANK_BIN?.trim() || "970422";
  const accountNo = process.env.PAYOS_ACCOUNT_NO?.trim() || "0987654321";
  const accountName =
    process.env.PAYOS_ACCOUNT_NAME?.trim() || "MOCHIMATE STUDIO";

  // Sandbox helper signature ONLY provided when live PayOS keys are unset
  // so local verification can exercise genuine HMAC-SHA256 webhook verification.
  const sandboxRef = `PAYOS-${order.orderCode}`;
  const sandboxPreview = !capabilities.payosConfigured
    ? {
        orderCode: order.orderCode,
        amountVnd: order.amountVnd,
        gatewayRef: sandboxRef,
        status: "PAID" as const,
        signature: signPayosWebhook({
          orderCode: order.orderCode,
          amountVnd: order.amountVnd,
          gatewayRef: sandboxRef,
          status: "PAID",
        }),
      }
    : null;

  return NextResponse.json(
    {
      ok: true,
      order,
      vietqr: {
        bankBin,
        accountNo,
        accountName,
        amountVnd: order.amountVnd,
        transferContent: order.orderCode,
      },
      sandboxPreview,
    },
    { status: 201 }
  );
}
