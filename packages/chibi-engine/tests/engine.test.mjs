import assert from "node:assert/strict";
import test from "node:test";
import { MeshPlane, Texture } from "pixi.js";
import {
  claimDailyQuestPure,
  claimMailAttachmentsPure,
  computeBondProgress,
  createStarterMailbox,
  evaluateGiftForChibi,
  getGiftById,
  redeemGiftCodePure,
  totalXpForLevel,
} from "@mochimate/shared";
import {
  ActionChoreographer,
  EmotionManager,
  InteractionDetector,
  ShimejiPetAgent,
  SpringBone,
  SquashStretch,
  resolvePersonalityReaction,
} from "../dist/index.js";

test("SpringBone converges smoothly without exploding under clamped dt", () => {
  const bone = new SpringBone({ stiffness: 160, damping: 14, maxAngle: 0.65 });
  bone.applyImpulse(8);
  for (let i = 0; i < 180; i++) {
    const angle = bone.step(0.016);
    assert.ok(Number.isFinite(angle));
    assert.ok(Math.abs(angle) <= 0.65);
  }
  assert.ok(Math.abs(bone.angle) < 0.05);
});

test("SquashStretch deforms and rebounds back to (1, 1)", () => {
  const squash = new SquashStretch();
  squash.trigger(0.3);
  assert.ok(squash.scaleX > 1.2);
  assert.ok(squash.scaleY < 0.85);

  for (let i = 0; i < 180; i++) {
    squash.step(0.016);
  }
  assert.ok(Math.abs(squash.scaleX - 1) < 0.02);
  assert.ok(Math.abs(squash.scaleY - 1) < 0.02);
});

test("PersonalityMatrix differentiates reactions across traits", () => {
  const tsunderePinch = resolvePersonalityReaction("tsundere", "pinch_cheek");
  const shyPinch = resolvePersonalityReaction("shy", "pinch_cheek");
  const energeticPinch = resolvePersonalityReaction("energetic", "pinch_cheek");

  assert.equal(tsunderePinch.emotion, "pout");
  assert.equal(shyPinch.emotion, "teary");
  assert.equal(energeticPinch.emotion, "surprised");
});

test("EmotionManager transitions pout -> poke_pout cleanly when poked on cheek", () => {
  const manager = new EmotionManager("tsundere");
  const first = manager.triggerInteraction("pinch_cheek");
  assert.equal(first.emotion, "pout");
  assert.equal(manager.getSnapshot().emotion, "pout");

  // Step briefly so cheekPuffAmount rises
  for (let i = 0; i < 30; i++) {
    manager.step(0.016);
  }
  assert.ok(manager.getSnapshot().cheekPuffAmount > 0.8);

  // Poking a pouting cheek triggers poke_pout -> shy forgiveness
  const second = manager.triggerInteraction("pinch_cheek");
  assert.equal(second.emotion, "shy");
  assert.equal(manager.getSnapshot().emotion, "shy");
});

test("InteractionDetector registers head petting after stroke threshold", () => {
  const detector = new InteractionDetector();
  assert.equal(detector.recordHeadStroke(10, 0, 1000), false);
  assert.equal(detector.recordHeadStroke(20, 5, 1100), true);
  // Cooldown prevents instant double fire
  assert.equal(detector.recordHeadStroke(30, 0, 1200), false);
  assert.equal(detector.recordHeadStroke(30, 0, 1600), true);
});

test("ActionChoreographer plays exclusive and universal actions and completes cleanly", () => {
  const choreo = new ActionChoreographer();
  choreo.play("bunny_high_hop", 1.2);
  assert.equal(choreo.getActiveAction(), "bunny_high_hop");

  let peakLift = 0;
  let burstSeen = false;
  let completed = null;
  for (let i = 0; i < 80; i++) {
    const res = choreo.step(0.02, false);
    if (res.frame.offsetY < peakLift) peakLift = res.frame.offsetY;
    if (res.frame.burstKind) burstSeen = true;
    if (res.completedAction) completed = res.completedAction;
  }

  assert.ok(peakLift < -40, "bunny_high_hop must jump significantly upward");
  assert.equal(burstSeen, true);
  assert.equal(completed, "bunny_high_hop");
  assert.equal(choreo.getActiveAction(), null);
});

test("ActionChoreographer executes Luna Noctis exclusive starlight_cast & tsun_hmph moves", () => {
  const choreo = new ActionChoreographer();

  choreo.play("starlight_cast", 1.0);
  let sawStars = false;
  let sawHappy = false;
  for (let i = 0; i < 60; i++) {
    const res = choreo.step(0.02, false);
    if (res.frame.burstKind === "stars") sawStars = true;
    if (res.frame.suggestEmotion === "happy") sawHappy = true;
  }
  assert.equal(sawStars, true);
  assert.equal(sawHappy, true);
  assert.equal(choreo.getActiveAction(), null);

  choreo.play("tsun_hmph", 1.0);
  let sawPout = false;
  let sawShyEnding = false;
  for (let i = 0; i < 60; i++) {
    const res = choreo.step(0.02, false);
    if (res.frame.suggestEmotion === "pout") sawPout = true;
    if (res.frame.suggestEmotion === "shy" && res.frame.burstKind === "hearts") {
      sawShyEnding = true;
    }
  }
  assert.equal(sawPout, true);
  assert.equal(sawShyEnding, true);
});

test("ActionChoreographer handles shared eat_nom, dislike_grimace, and study_focus actions", () => {
  const choreo = new ActionChoreographer();

  choreo.play("eat_nom", 1.2);
  let eatHearts = false;
  for (let i = 0; i < 70; i++) {
    const res = choreo.step(0.02, false);
    if (res.frame.burstKind === "hearts") eatHearts = true;
  }
  assert.equal(eatHearts, true);

  choreo.play("dislike_grimace", 1.0);
  let sawDislikePout = false;
  for (let i = 0; i < 60; i++) {
    const res = choreo.step(0.02, false);
    if (res.frame.suggestEmotion === "pout") sawDislikePout = true;
  }
  assert.equal(sawDislikePout, true);

  choreo.play("study_focus", 1.0);
  let sawNotes = false;
  for (let i = 0; i < 60; i++) {
    const res = choreo.step(0.02, false);
    if (res.frame.burstKind === "notes") sawNotes = true;
  }
  assert.equal(sawNotes, true);
});

test("Shared Gift affinity & Bond level math computes x2 favorite, x0.5 disliked, and Lv.50 cap", () => {
  const boba = getGiftById("boba_tea");
  const tart = getGiftById("blueberry_tart");
  const espresso = getGiftById("dark_espresso");
  assert.ok(boba && tart && espresso);

  const mochiLikesBoba = evaluateGiftForChibi(boba, "mochi-berry");
  const lunaNeutralBoba = evaluateGiftForChibi(boba, "luna-noctis");
  const mochiDislikesEspresso = evaluateGiftForChibi(espresso, "mochi-berry");

  assert.equal(mochiLikesBoba.affinity, "favorite");
  assert.equal(mochiLikesBoba.xp, boba.baseBondXp * 2);
  assert.equal(lunaNeutralBoba.affinity, "normal");
  assert.equal(mochiDislikesEspresso.affinity, "disliked");
  assert.ok(mochiDislikesEspresso.xp < espresso.baseBondXp);

  const lv50Xp = totalXpForLevel(50);
  const prog = computeBondProgress(lv50Xp + 500, 50);
  assert.equal(prog.level, 50);
  assert.equal(prog.progressPct, 100);
});

test("MeshPlane initialized with Texture.EMPTY expands vertices cleanly after explicit dimension resize", () => {
  const plane = new MeshPlane({
    texture: Texture.EMPTY,
    verticesX: 16,
    verticesY: 22,
  });
  plane.autoResize = false;

  const geometry = plane.geometry;
  geometry.width = 512;
  geometry.height = 512;
  geometry.verticesX = 16;
  geometry.verticesY = 22;
  geometry.build({});

  const data = geometry.getAttribute("aPosition").buffer.data;
  const maxX = Math.max(...Array.from(data).filter((_, idx) => idx % 2 === 0));
  const maxY = Math.max(...Array.from(data).filter((_, idx) => idx % 2 === 1));
  assert.equal(maxX, 512);
  assert.equal(maxY, 512);
});

test("ShimejiPetAgent walks within workArea bounds, supports drag-throw gravity & floor landing", () => {
  const pet = new ShimejiPetAgent("tsundere", { width: 800, height: 600, floorY: 600 }, 400, 600);
  pet.commandAction("walk");
  for (let i = 0; i < 60; i++) {
    pet.step(0.016);
  }
  assert.ok(pet.x >= 60 && pet.x <= 740);

  // Pick up and throw across screen
  pet.startDrag(400, 560);
  assert.equal(pet.state, "drag");
  pet.moveDrag(460, 220, 0.016);
  pet.moveDrag(520, 180, 0.016);
  pet.releaseDrag();
  assert.equal(pet.state, "fall");

  // Step until gravity lands her smoothly back onto taskbar floor
  for (let i = 0; i < 240; i++) {
    pet.step(0.016);
  }
  assert.ok(Math.abs(pet.y - 600) < 2, `Expected floor landing near 600, got ${pet.y}`);
  assert.notEqual(pet.state, "fall");
});

test("ShimejiPetAgent social awareness triggers mutual greeting when two pets meet", () => {
  const mochi = new ShimejiPetAgent("sweet", { width: 800, height: 600, floorY: 600 }, 300, 600);
  const luna = new ShimejiPetAgent("tsundere", { width: 800, height: 600, floorY: 600 }, 350, 600);
  mochi.commandAction("walk");
  luna.commandAction("walk");
  const peers = [
    { agent: mochi, name: "Mochi Berry" },
    { agent: luna, name: "Luna Noctis" },
  ];

  // Step past initial 4s social cooldown
  for (let i = 0; i < 6; i++) {
    mochi.stepSocialAwareness(peers, 1.0);
  }
  const snapMochi = mochi.step(0.016);
  const snapLuna = luna.step(0.016);
  assert.equal(snapMochi.state, "happy");
  assert.equal(snapLuna.state, "happy");
  assert.ok(snapMochi.popupText && snapMochi.popupText.includes("Luna"));
});

test("Giftcode, Mailbox anti-double-claim, and Daily Quest math are idempotent", () => {
  const r1 = redeemGiftCodePure(" mochimate2026 ", []);
  assert.equal(r1.ok, true);
  assert.ok(r1.mail);

  const dup = redeemGiftCodePure("MOCHIMATE2026", ["MOCHIMATE2026"]);
  assert.equal(dup.ok, false);
  assert.equal(dup.reason, "already_redeemed");

  const mailbox = [...createStarterMailbox(), r1.mail];
  const claim1 = claimMailAttachmentsPure(mailbox);
  assert.equal(claim1.claimedCount, 3);
  assert.ok(claim1.coinsAdded > 0 && claim1.diamondsAdded > 0);

  // Double-claim attempt on already claimed mailbox yields zero rewards
  const claim2 = claimMailAttachmentsPure(claim1.nextMailbox);
  assert.equal(claim2.claimedCount, 0);
  assert.equal(claim2.coinsAdded, 0);
  assert.equal(claim2.diamondsAdded, 0);

  const notReady = claimDailyQuestPure("quest_pet_3", { quest_pet_3: 2 }, []);
  assert.equal(notReady.ok, false);
  const ready = claimDailyQuestPure("quest_pet_3", { quest_pet_3: 3 }, []);
  assert.equal(ready.ok, true);
  const already = claimDailyQuestPure("quest_pet_3", { quest_pet_3: 3 }, ["quest_pet_3"]);
  assert.equal(already.ok, false);
});

test("Billing order codes, PayOS canonical payload, and state machine transitions", async () => {
  const shared = await import("@mochimate/shared");
  const code = shared.generateOrderCode(new Date("2026-12-04T00:00:00Z"), "AB99");
  assert.equal(code, "MC-20261204-AB99");

  const canonical = shared.canonicalPayosPayloadString({
    orderCode: code,
    amountVnd: 79000,
    gatewayRef: "PAYOS-XYZ",
    status: "PAID",
  });
  assert.equal(
    canonical,
    "amountVnd=79000&gatewayRef=PAYOS-XYZ&orderCode=MC-20261204-AB99&status=PAID"
  );

  assert.equal(shared.isValidOrderTransition("PENDING", "PAID"), true);
  assert.equal(shared.isValidOrderTransition("PAID", "SENT_TO_MAILBOX"), true);
  assert.equal(shared.isValidOrderTransition("SENT_TO_MAILBOX", "CLAIMED"), true);
  assert.equal(shared.isValidOrderTransition("CLAIMED", "PENDING"), false);
  assert.equal(shared.isValidOrderTransition("PENDING", "CLAIMED"), false);
});
