"use client";

const DESKTOP_BRIDGE_URL = "http://127.0.0.1:47831";

export async function checkDesktopShimejiStatus(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 500);
    const res = await fetch(`${DESKTOP_BRIDGE_URL}/health`, {
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

export async function spawnOnDesktopShimeji(payload: {
  chibiId: string;
  outfitId?: string;
  awakenedForm?: boolean;
}): Promise<boolean> {
  try {
    const res = await fetch(`${DESKTOP_BRIDGE_URL}/spawn`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}
