import { NextResponse } from "next/server";
import { getServerSession } from "@/server/auth";
import {
  claimServerMailInDb,
  readDbSnapshot,
  runDbTransaction,
} from "@/server/db";

export async function GET() {
  const session = await getServerSession();
  const effectiveUserId = session?.userId ?? "user-demo-mochimate";
  const db = await readDbSnapshot();
  const mails = db.mails.filter((m) => m.userId === effectiveUserId);
  return NextResponse.json({
    userId: effectiveUserId,
    mails,
  });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  const effectiveUserId = session?.userId ?? "user-demo-mochimate";

  let body: { mailId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Payload nhận thư không hợp lệ." },
      { status: 400 }
    );
  }

  if (!body.mailId) {
    return NextResponse.json(
      { error: "Thiếu mailId để xác nhận nhận quà." },
      { status: 400 }
    );
  }

  const result = await runDbTransaction((db) =>
    claimServerMailInDb(db, {
      userId: effectiveUserId,
      mailId: body.mailId!,
    })
  );

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }

  return NextResponse.json({
    ok: true,
    mail: result.mail,
    order: result.order,
  });
}
