import { createHmac, timingSafeEqual } from "node:crypto";
import { canonicalPayosPayloadString } from "@mochimate/shared";

const DEV_PAYOS_SECRET = "mochimate-local-payos-checksum-dev-only";
const DEV_SESSION_SECRET = "mochimate-local-session-hmac-dev-only";

export function getPayosChecksumKey(): string {
  return process.env.PAYOS_CHECKSUM_KEY?.trim() || DEV_PAYOS_SECRET;
}

export function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || DEV_SESSION_SECRET;
}

export function signPayosWebhook(input: {
  orderCode: string;
  amountVnd: number;
  gatewayRef: string;
  status: string;
}): string {
  const canonical = canonicalPayosPayloadString(input);
  return createHmac("sha256", getPayosChecksumKey())
    .update(canonical, "utf8")
    .digest("hex");
}

export function verifyPayosWebhook(
  input: {
    orderCode: string;
    amountVnd: number;
    gatewayRef: string;
    status: string;
  },
  providedSignature: string
): boolean {
  if (!providedSignature || !/^[a-fA-F0-9]{64}$/.test(providedSignature.trim())) {
    return false;
  }
  const expected = signPayosWebhook(input);
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(providedSignature.trim().toLowerCase(), "hex");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function signSessionCookieValue(payloadJson: string): string {
  const encoded = Buffer.from(payloadJson, "utf8").toString("base64url");
  const sig = createHmac("sha256", getSessionSecret())
    .update(encoded, "utf8")
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionCookieValue(token: string | undefined): string | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;
  const expectedSig = createHmac("sha256", getSessionSecret())
    .update(encoded, "utf8")
    .digest("base64url");
  const a = Buffer.from(expectedSig, "utf8");
  const b = Buffer.from(sig, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    return Buffer.from(encoded, "base64url").toString("utf8");
  } catch {
    return null;
  }
}
