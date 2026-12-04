import { NextResponse } from "next/server";
import {
  processVerifiedPayosWebhookInDb,
  runDbTransaction,
} from "@/server/db";

export async function POST(request: Request) {
  let body: {
    orderCode?: string;
    amountVnd?: number;
    gatewayRef?: string;
    status?: string;
    signature?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Payload webhook JSON không hợp lệ." },
      { status: 400 }
    );
  }

  const headerSig = request.headers.get("x-payos-signature") ?? undefined;
  const signature = (body.signature || headerSig || "").trim();

  if (
    !body.orderCode ||
    typeof body.amountVnd !== "number" ||
    !body.gatewayRef ||
    !body.status
  ) {
    return NextResponse.json(
      {
        error:
          "Thiếu trường bắt buộc: orderCode, amountVnd, gatewayRef, status.",
      },
      { status: 400 }
    );
  }

  const result = await runDbTransaction((db) =>
    processVerifiedPayosWebhookInDb(db, {
      orderCode: body.orderCode!,
      amountVnd: body.amountVnd!,
      gatewayRef: body.gatewayRef!,
      status: body.status!,
      signature,
    })
  );

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.statusCode }
    );
  }

  return NextResponse.json({
    ok: true,
    idempotentDuplicate: result.idempotentDuplicate,
    order: result.order,
    mail: result.mail,
    message: result.message,
  });
}
