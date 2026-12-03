import { contextBridge, ipcRenderer } from "electron";

export type DesktopShimejiCommand =
  | { type: "spawn"; chibiId: string; outfitId?: string; awakenedForm?: boolean }
  | { type: "toggle-2d"; instanceId?: string }
  | { type: "set-outfit"; instanceId: string; outfitId: string }
  | {
      type: "pet-action";
      instanceId: string;
      action: "walk" | "sit" | "sleep" | "happy" | "climb";
    }
  | { type: "remove-pet"; instanceId: string }
  | { type: "gather-all" }
  | { type: "clear-all" };

export interface ContextMenuPetInfo {
  instanceId: string;
  chibiId: string;
  chibiName: string;
  awakenedForm: boolean;
  outfitId: string;
  outfits: { id: string; name: string }[];
  totalPets: number;
}

contextBridge.exposeInMainWorld("mochimateDesktop", {
  setHover: (hovering: boolean) => {
    ipcRenderer.send("shimeji:hover", hovering);
  },
  openPetMenu: (info: ContextMenuPetInfo) => {
    ipcRenderer.send("shimeji:context-menu", info);
  },
  onCommand: (handler: (cmd: DesktopShimejiCommand) => void) => {
    const listener = (_ev: unknown, cmd: DesktopShimejiCommand) => handler(cmd);
    ipcRenderer.on("shimeji:command", listener);
    return () => {
      ipcRenderer.removeListener("shimeji:command", listener);
    };
  },
});
