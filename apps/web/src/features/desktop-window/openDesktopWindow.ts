"use client";

export interface DocumentPiP {
  requestWindow: (options?: { width?: number; height?: number }) => Promise<Window>;
}

export type DesktopWindowMode = "document-pip" | "popup" | "blocked";

/**
 * Opens an always-on-top floating desktop companion window using the browser's
 * Document Picture-in-Picture API (Chrome/Edge), falling back cleanly to a
 * compact standalone popup window for browsers without Document PiP.
 */
export async function openFloatingDesktopWindow(
  routePath: string
): Promise<DesktopWindowMode> {
  if (typeof window === "undefined") return "blocked";

  const docPiP = (window as unknown as { documentPictureInPicture?: DocumentPiP })
    .documentPictureInPicture;

  if (docPiP && typeof docPiP.requestWindow === "function") {
    try {
      const pipWin = await docPiP.requestWindow({
        width: 340,
        height: 490,
      });

      pipWin.document.body.style.margin = "0";
      pipWin.document.body.style.padding = "0";
      pipWin.document.body.style.overflow = "hidden";
      pipWin.document.body.style.background = "#fff7fb";

      const iframe = pipWin.document.createElement("iframe");
      iframe.src = routePath;
      iframe.title = "MochiMate Desktop Companion";
      iframe.style.border = "0";
      iframe.style.width = "100vw";
      iframe.style.height = "100vh";
      iframe.style.display = "block";
      pipWin.document.body.appendChild(iframe);

      return "document-pip";
    } catch {
      // Fall through to standalone popup if user/browser declined Doc PiP
    }
  }

  const popup = window.open(
    routePath,
    "mochimate-desktop-window",
    "popup=yes,width=350,height=510,resizable=yes"
  );

  return popup ? "popup" : "blocked";
}
