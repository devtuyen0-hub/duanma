import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { CHIBI_CATALOG } from "@mochimate/shared";
import {
  app,
  BrowserWindow,
  ipcMain,
  Menu,
  nativeImage,
  protocol,
  screen,
  shell,
  Tray,
} from "electron";
import type { ContextMenuPetInfo, DesktopShimejiCommand } from "./preload.js";

const BRIDGE_PORT = 47831;

protocol.registerSchemesAsPrivileged([
  {
    scheme: "mochimate-asset",
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
    },
  },
]);

let mainWin: BrowserWindow | null = null;
let tray: Tray | null = null;
let bridgeServer: http.Server | null = null;

function resolvePublicRoot(): string {
  // dist/main.cjs -> apps/desktop/dist -> ../../web/public
  const workspacePublic = path.resolve(__dirname, "../../web/public");
  if (fs.existsSync(workspacePublic)) return workspacePublic;
  return path.resolve(process.resourcesPath, "public");
}

function sendCommand(cmd: DesktopShimejiCommand) {
  if (mainWin && !mainWin.isDestroyed()) {
    mainWin.webContents.send("shimeji:command", cmd);
  }
}

function createOverlayWindow() {
  const { x, y, width, height } = screen.getPrimaryDisplay().workArea;

  mainWin = new BrowserWindow({
    x,
    y,
    width,
    height,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    backgroundColor: "#00000000",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWin.setAlwaysOnTop(true, "screen-saver");
  mainWin.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  mainWin.setIgnoreMouseEvents(true, { forward: true });

  void mainWin.loadFile(path.join(__dirname, "renderer.html"));

  screen.on("display-metrics-changed", () => {
    if (!mainWin || mainWin.isDestroyed()) return;
    const area = screen.getPrimaryDisplay().workArea;
    mainWin.setBounds(area);
  });
}

function createTray() {
  const publicRoot = resolvePublicRoot();
  const iconCandidate = path.join(
    publicRoot,
    "chibis/mochi-berry/cafe/neutral.png"
  );
  const rawImg = fs.existsSync(iconCandidate)
    ? nativeImage.createFromPath(iconCandidate).resize({ width: 32, height: 32 })
    : nativeImage.createEmpty();

  tray = new Tray(rawImg);
  tray.setToolTip("MochiMate Shimeji Desktop Companion");

  const spawnItems = CHIBI_CATALOG.map((c) => ({
    label: `Gọi thêm ${c.name} lên Desktop`,
    click: () => sendCommand({ type: "spawn", chibiId: c.id }),
  }));

  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: "MochiMate Shimeji Overlay", enabled: false },
      { type: "separator" },
      ...spawnItems,
      { type: "separator" },
      {
        label: "Đổi Chibi ↔ 2D Thức Tỉnh (Tất cả)",
        click: () => sendCommand({ type: "toggle-2d" }),
      },
      {
        label: "Gom các bé về giữa Taskbar",
        click: () => sendCommand({ type: "gather-all" }),
      },
      {
        label: "Mở trang Web MochiMate (localhost:3000)",
        click: () => void shell.openExternal("http://localhost:3000"),
      },
      { type: "separator" },
      {
        label: "Thoát Shimeji Desktop",
        click: () => app.quit(),
      },
    ])
  );
}

function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) return false;
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

function startLocalBridge() {
  bridgeServer = http.createServer((req, res) => {
    const origin = req.headers.origin;
    if (isAllowedOrigin(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin!);
    }
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.method === "GET" && req.url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: true, mode: "electron-shimeji" }));
      return;
    }

    if (req.method === "POST" && req.url === "/spawn") {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk;
        if (body.length > 8192) req.destroy();
      });
      req.on("end", () => {
        try {
          const parsed = JSON.parse(body || "{}") as {
            chibiId?: string;
            outfitId?: string;
            awakenedForm?: boolean;
          };
          if (parsed.chibiId) {
            sendCommand({
              type: "spawn",
              chibiId: parsed.chibiId,
              outfitId: parsed.outfitId,
              awakenedForm: Boolean(parsed.awakenedForm),
            });
          }
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ ok: true }));
        } catch {
          res.writeHead(400);
          res.end();
        }
      });
      return;
    }

    res.writeHead(404);
    res.end();
  });

  bridgeServer.on("error", () => {
    // Ignore port-in-use silently if already listening
  });
  bridgeServer.listen(BRIDGE_PORT, "127.0.0.1");
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    sendCommand({ type: "gather-all" });
  });

  void app.whenReady().then(() => {
    const publicRoot = resolvePublicRoot();

    protocol.handle("mochimate-asset", async (request) => {
      const url = new URL(request.url);
      const rel = decodeURIComponent(
        path.posix.join(url.hostname, url.pathname)
      ).replace(/^\/+/, "");
      const resolved = path.resolve(publicRoot, rel);
      if (!resolved.startsWith(publicRoot)) {
        return new Response("Forbidden", { status: 403 });
      }
      try {
        const data = await fs.promises.readFile(resolved);
        const ext = path.extname(resolved).toLowerCase();
        const mime = ext === ".png" ? "image/png" : "application/octet-stream";
        return new Response(data, { headers: { "Content-Type": mime } });
      } catch {
        return new Response("Not Found", { status: 404 });
      }
    });

    ipcMain.on("shimeji:hover", (_ev, hovering: boolean) => {
      if (!mainWin || mainWin.isDestroyed()) return;
      mainWin.setIgnoreMouseEvents(!hovering, { forward: true });
    });

    ipcMain.on("shimeji:context-menu", (_ev, info: ContextMenuPetInfo) => {
      if (!mainWin || mainWin.isDestroyed()) return;
      const outfitSubmenu = info.outfits.map((o) => ({
        label: o.name,
        type: "radio" as const,
        checked: o.id === info.outfitId,
        click: () =>
          sendCommand({
            type: "set-outfit",
            instanceId: info.instanceId,
            outfitId: o.id,
          }),
      }));

      const spawnSubmenu = CHIBI_CATALOG.map((c) => ({
        label: `Thêm ${c.name}`,
        click: () => sendCommand({ type: "spawn", chibiId: c.id }),
      }));

      const menu = Menu.buildFromTemplate([
        { label: `${info.chibiName}`, enabled: false },
        { type: "separator" },
        {
          label: info.awakenedForm
            ? "Quay về Dạng Chibi"
            : "Biến Hình Dạng 2D Thức Tỉnh",
          click: () =>
            sendCommand({ type: "toggle-2d", instanceId: info.instanceId }),
        },
        { label: "Đổi Trang Phục", submenu: outfitSubmenu },
        {
          label: "Điều Khiển Hành Động",
          submenu: [
            {
              label: "Đi dạo trên Taskbar",
              click: () =>
                sendCommand({
                  type: "pet-action",
                  instanceId: info.instanceId,
                  action: "walk",
                }),
            },
            {
              label: "Leo cạnh màn hình",
              click: () =>
                sendCommand({
                  type: "pet-action",
                  instanceId: info.instanceId,
                  action: "climb",
                }),
            },
            {
              label: "Ngồi nghỉ ngơi",
              click: () =>
                sendCommand({
                  type: "pet-action",
                  instanceId: info.instanceId,
                  action: "sit",
                }),
            },
            {
              label: "Ngủ gật (Zzz)",
              click: () =>
                sendCommand({
                  type: "pet-action",
                  instanceId: info.instanceId,
                  action: "sleep",
                }),
            },
            {
              label: "Nhảy vui vẻ ✨",
              click: () =>
                sendCommand({
                  type: "pet-action",
                  instanceId: info.instanceId,
                  action: "happy",
                }),
            },
          ],
        },
        { type: "separator" },
        { label: "Gọi Thêm Bạn Chibi", submenu: spawnSubmenu },
        ...(info.totalPets > 1
          ? [
              {
                label: "Thu hồi bé này",
                click: () =>
                  sendCommand({
                    type: "remove-pet",
                    instanceId: info.instanceId,
                  }),
              },
            ]
          : []),
        { type: "separator" },
        { label: "Thoát Shimeji Desktop", click: () => app.quit() },
      ]);
      menu.popup({ window: mainWin });
    });

    createOverlayWindow();
    createTray();
    startLocalBridge();
  });

  app.on("window-all-closed", () => {
    bridgeServer?.close();
    if (process.platform !== "darwin") {
      app.quit();
    }
  });
}
