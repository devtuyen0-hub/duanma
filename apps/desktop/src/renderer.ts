import {
  ShimejiPetAgent,
  drawLayeredShimejiPet,
  loadShimejiFormAssets,
  resolvePersonalityReaction,
  type LoadedShimejiForm,
} from "@mochimate/chibi-engine";
import {
  CHIBI_CATALOG,
  getChibiProfileById,
  type ChibiCharacterProfile,
  type EquippedWardrobe,
} from "@mochimate/shared";
import type { ContextMenuPetInfo, DesktopShimejiCommand } from "./preload.js";

declare global {
  interface Window {
    mochimateDesktop: {
      setHover: (hovering: boolean) => void;
      openPetMenu: (info: ContextMenuPetInfo) => void;
      onCommand: (handler: (cmd: DesktopShimejiCommand) => void) => () => void;
    };
  }
}

interface DesktopPetInstance {
  instanceId: string;
  profile: ChibiCharacterProfile;
  wardrobe: EquippedWardrobe;
  awakenedForm: boolean;
  agent: ShimejiPetAgent;
  chibiForms: Map<string, LoadedShimejiForm>;
  awakenedFormAssets?: LoadedShimejiForm;
}

const PET_DISPLAY_HEIGHT = 185;
const AWAKENED_DISPLAY_HEIGHT = 235;

const canvas = document.getElementById("shimeji-canvas") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;

let dpr = window.devicePixelRatio || 1;
const resizeCanvas = () => {
  dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const pet of pets) {
    pet.agent.setBounds({
      width: window.innerWidth,
      height: window.innerHeight,
      floorY: window.innerHeight,
      petHalfWidth: 62,
      petHeight: pet.awakenedForm ? AWAKENED_DISPLAY_HEIGHT : PET_DISPLAY_HEIGHT,
    });
  }
};

function resolveDesktopAsset(assetPath: string): string {
  const clean = assetPath.replace(/^\/+/, "");
  return `mochimate-asset://${clean}`;
}

const pets: DesktopPetInstance[] = [];
let nextPetSeq = 1;

async function spawnPet(
  chibiId: string,
  outfitId?: string,
  awakenedForm = false
) {
  const profile = getChibiProfileById(chibiId) ?? CHIBI_CATALOG[0];
  const chosenOutfitId = outfitId ?? profile.outfits[0].id;
  const startX =
    window.innerWidth * 0.3 +
    ((pets.length * 170) % Math.max(200, window.innerWidth * 0.5));

  const agent = new ShimejiPetAgent(
    profile.trait,
    {
      width: window.innerWidth,
      height: window.innerHeight,
      floorY: window.innerHeight,
      petHalfWidth: 62,
      petHeight: awakenedForm ? AWAKENED_DISPLAY_HEIGHT : PET_DISPLAY_HEIGHT,
    },
    startX,
    window.innerHeight
  );

  const instance: DesktopPetInstance = {
    instanceId: `pet-${nextPetSeq++}`,
    profile,
    wardrobe: {
      outfitId: chosenOutfitId,
      headwearId: null,
      eyewearId: null,
      handheldId: null,
    },
    awakenedForm,
    agent,
    chibiForms: new Map(),
  };

  pets.push(instance);

  await Promise.all([
    ...profile.outfits.map(async (outfit) => {
      const form = await loadShimejiFormAssets(
        outfit.layered,
        outfit.sprites.neutral,
        resolveDesktopAsset
      );
      instance.chibiForms.set(outfit.id, form);
    }),
    loadShimejiFormAssets(
      profile.awakening.layered2D,
      profile.awakening.sprite2D,
      resolveDesktopAsset
    ).then((form) => {
      instance.awakenedFormAssets = form;
    }),
  ]);
}

function getPetDisplayHeight(pet: DesktopPetInstance): number {
  return pet.awakenedForm ? AWAKENED_DISPLAY_HEIGHT : PET_DISPLAY_HEIGHT;
}

function hitTestPet(x: number, y: number): DesktopPetInstance | null {
  for (let i = pets.length - 1; i >= 0; i--) {
    const pet = pets[i];
    const h = getPetDisplayHeight(pet);
    const curY = pet.agent.y + (pet.agent.state === "sit" || pet.agent.state === "sleep" ? 6 : 0);
    if (
      Math.abs(x - pet.agent.x) <= 72 &&
      y >= curY - h - 18 &&
      y <= curY + 14
    ) {
      return pet;
    }
  }
  return null;
}

let hoveredPetId: string | null = null;
let draggingPet: DesktopPetInstance | null = null;
let dragMoved = false;
let lastPointerTime = performance.now();
let lastIgnoreHover = false;

const syncHoverIpc = (hovering: boolean) => {
  if (hovering !== lastIgnoreHover) {
    lastIgnoreHover = hovering;
    window.mochimateDesktop.setHover(hovering);
  }
};

window.addEventListener("pointermove", (e) => {
  const now = performance.now();
  const dt = (now - lastPointerTime) / 1000;
  lastPointerTime = now;

  if (draggingPet) {
    dragMoved = true;
    draggingPet.agent.moveDrag(e.clientX, e.clientY, dt);
    syncHoverIpc(true);
    return;
  }

  const hit = hitTestPet(e.clientX, e.clientY);
  hoveredPetId = hit ? hit.instanceId : null;
  canvas.style.cursor = hit ? "grab" : "default";
  syncHoverIpc(Boolean(hit));
});

window.addEventListener("pointerdown", (e) => {
  if (e.button === 2) {
    const hit = hitTestPet(e.clientX, e.clientY);
    if (hit) {
      window.mochimateDesktop.openPetMenu({
        instanceId: hit.instanceId,
        chibiId: hit.profile.id,
        chibiName: hit.profile.name,
        awakenedForm: hit.awakenedForm,
        outfitId: hit.wardrobe.outfitId,
        outfits: hit.profile.outfits.map((o) => ({ id: o.id, name: o.name })),
        totalPets: pets.length,
      });
    }
    return;
  }

  if (e.button !== 0) return;
  const hit = hitTestPet(e.clientX, e.clientY);
  if (!hit) return;

  draggingPet = hit;
  dragMoved = false;
  lastPointerTime = performance.now();
  hit.agent.startDrag(e.clientX, e.clientY);
  canvas.style.cursor = "grabbing";
  syncHoverIpc(true);
});

window.addEventListener("pointerup", (e) => {
  if (!draggingPet) return;
  const released = draggingPet;
  draggingPet = null;
  released.agent.releaseDrag();
  if (!dragMoved) {
    const reaction = resolvePersonalityReaction(
      released.profile.trait,
      "pet_head"
    );
    released.agent.triggerPet(reaction.dialogueHint);
  }
  const hit = hitTestPet(e.clientX, e.clientY);
  hoveredPetId = hit ? hit.instanceId : null;
  canvas.style.cursor = hit ? "grab" : "default";
  syncHoverIpc(Boolean(hit));
});

window.mochimateDesktop.onCommand((cmd) => {
  if (cmd.type === "spawn") {
    void spawnPet(cmd.chibiId, cmd.outfitId, cmd.awakenedForm);
  } else if (cmd.type === "toggle-2d") {
    for (const pet of pets) {
      if (!cmd.instanceId || pet.instanceId === cmd.instanceId) {
        pet.awakenedForm = !pet.awakenedForm;
        pet.agent.triggerPet();
      }
    }
  } else if (cmd.type === "set-outfit") {
    const target = pets.find((p) => p.instanceId === cmd.instanceId);
    if (target) {
      target.awakenedForm = false;
      target.wardrobe = { ...target.wardrobe, outfitId: cmd.outfitId };
      target.agent.triggerPet();
    }
  } else if (cmd.type === "pet-action") {
    const target = pets.find((p) => p.instanceId === cmd.instanceId);
    if (target) {
      target.agent.commandAction(cmd.action);
    }
  } else if (cmd.type === "remove-pet") {
    if (pets.length > 1) {
      const idx = pets.findIndex((p) => p.instanceId === cmd.instanceId);
      if (idx >= 0) pets.splice(idx, 1);
    }
  } else if (cmd.type === "gather-all") {
    pets.forEach((pet, idx) => {
      pet.agent.x = window.innerWidth * 0.42 + idx * 140;
      pet.agent.y = window.innerHeight;
      pet.agent.commandAction("happy");
    });
  } else if (cmd.type === "clear-all") {
    pets.splice(1);
  }
});

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Spawn Mochi Berry & Luna Noctis walking together on Windows Desktop
void spawnPet("mochi-berry");
void spawnPet("luna-noctis");

let lastFrame = performance.now();
function loop(now: number) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const elapsedSec = now / 1000;

  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  const peers = pets.map((p) => ({ agent: p.agent, name: p.profile.name }));

  for (const pet of pets) {
    pet.agent.stepSocialAwareness(peers, dt);
    const snap = pet.agent.step(dt);
    const form = pet.awakenedForm
      ? pet.awakenedFormAssets
      : pet.chibiForms.get(pet.wardrobe.outfitId);

    drawLayeredShimejiPet(ctx, form, {
      snapshot: snap,
      displayHeight: getPetDisplayHeight(pet),
      elapsedSec,
      isHovered: hoveredPetId === pet.instanceId,
      showShadow: true,
      profile: pet.profile,
      wardrobe: pet.wardrobe,
      isAwakened: pet.awakenedForm,
    });
  }

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
