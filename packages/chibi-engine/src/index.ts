export const ENGINE_VERSION = "0.2.0-phase1";
export const ENGINE_TARGET_FPS = 60;

export { ChibiRig } from "./ChibiRig.js";
export { SpriteChibiRig } from "./SpriteChibiRig.js";
export {
  ActionChoreographer,
  type ActionPoseFrame,
  type ChibiActionId,
} from "./choreography/ActionChoreographer.js";
export {
  mountChibiStage,
  type ChibiStageHandle,
  type StageMountOptions,
} from "./StageController.js";
export {
  mountSpriteChibiStage,
  type SpriteChibiStageHandle,
  type SpriteStageMountOptions,
} from "./SpriteStageController.js";
export { EmotionManager, type EmotionSnapshot } from "./emotion/EmotionManager.js";
export { InteractionDetector, type PointerZone } from "./emotion/InteractionDetector.js";
export { resolvePersonalityReaction, type ReactionRule } from "./emotion/PersonalityMatrix.js";
export { CheekDeformer } from "./face/CheekDeformer.js";
export { EyeRig } from "./face/EyeRig.js";
export { FaceComposer } from "./face/FaceComposer.js";
export { MouthRig } from "./face/MouthRig.js";
export { TearAndSweatFX } from "./face/TearAndSweatFX.js";
export { ParticleEmitter } from "./fx/ParticleEmitter.js";
export { SpringBone, type SpringBoneOptions } from "./physics/SpringBone.js";
export { SquashStretch } from "./physics/SquashStretch.js";
export {
  ShimejiPetAgent,
  type ShimejiBounds,
  type ShimejiSnapshot,
  type ShimejiState,
} from "./shimeji/ShimejiPetAgent.js";
export {
  drawLayeredShimejiPet,
  loadShimejiFormAssets,
  type DrawShimejiPetOptions,
  type LoadedShimejiForm,
} from "./shimeji/CanvasShimejiRenderer.js";
