import type {
  ChibiEmotion,
  InteractionType,
  PersonalityTrait,
  PopupSymbol,
} from "@mochimate/shared";

export interface ReactionRule {
  emotion: ChibiEmotion;
  joyDelta: number;
  angerDelta: number;
  sadnessDelta: number;
  shynessDelta: number;
  popup: PopupSymbol | null;
  squashIntensity: number;
  earImpulse: number;
  dialogueHint: string;
}

type TraitMap = Partial<Record<InteractionType, ReactionRule>>;

const DEFAULT_RULES: Record<InteractionType, ReactionRule> = {
  pet_head: {
    emotion: "happy",
    joyDelta: 22,
    angerDelta: -25,
    sadnessDelta: -24,
    shynessDelta: 18,
    popup: "💕",
    squashIntensity: 0.14,
    earImpulse: 4.5,
    dialogueHint: "Êm quá đi~ Xoa nữa đi mà!",
  },
  pinch_cheek: {
    emotion: "pout",
    joyDelta: -10,
    angerDelta: 32,
    sadnessDelta: 8,
    shynessDelta: 0,
    popup: "💢",
    squashIntensity: -0.16,
    earImpulse: -5.5,
    dialogueHint: "Ui da! Đừng véo má người ta mà!",
  },
  poke_pout: {
    emotion: "shy",
    joyDelta: 10,
    angerDelta: -36,
    sadnessDelta: -10,
    shynessDelta: 28,
    popup: "💕",
    squashIntensity: 0.22,
    earImpulse: 3.0,
    dialogueHint: "Phụt...! Thôi được rồi, tha cho cậu lần này đó!",
  },
  drag_start: {
    emotion: "surprised",
    joyDelta: 0,
    angerDelta: 6,
    sadnessDelta: 0,
    shynessDelta: 0,
    popup: "❗",
    squashIntensity: -0.24,
    earImpulse: -6.5,
    dialogueHint: "Á! Sao tự dưng nhấc ẻm lên vậy?!",
  },
  drag_drop: {
    emotion: "neutral",
    joyDelta: 4,
    angerDelta: 0,
    sadnessDelta: 0,
    shynessDelta: 0,
    popup: null,
    squashIntensity: 0.28,
    earImpulse: 5.5,
    dialogueHint: "Hạ cánh an toàn!",
  },
  give_snack: {
    emotion: "happy",
    joyDelta: 35,
    angerDelta: -30,
    sadnessDelta: -35,
    shynessDelta: 10,
    popup: "✨",
    squashIntensity: 0.2,
    earImpulse: 6.0,
    dialogueHint: "Ngon xỉu luôn!! Cảm ơn cậu nhiều~",
  },
  praise: {
    emotion: "shy",
    joyDelta: 24,
    angerDelta: -20,
    sadnessDelta: -20,
    shynessDelta: 35,
    popup: "💕",
    squashIntensity: 0.12,
    earImpulse: 4.0,
    dialogueHint: "Th-thật hả? Ngại quá đi mất...",
  },
  neglect: {
    emotion: "teary",
    joyDelta: -24,
    angerDelta: 5,
    sadnessDelta: 45,
    shynessDelta: 0,
    popup: "💧",
    squashIntensity: 0.08,
    earImpulse: -2.0,
    dialogueHint: "Hic... sao cậu bỏ quên ẻm lâu vậy...",
  },
};

const TRAIT_OVERRIDES: Record<PersonalityTrait, TraitMap> = {
  sweet: {
    pet_head: {
      ...DEFAULT_RULES.pet_head,
      emotion: "happy",
      shynessDelta: 24,
      dialogueHint: "Hì hì, tay cậu ấm ghê luôn á~",
    },
    pinch_cheek: {
      ...DEFAULT_RULES.pinch_cheek,
      emotion: "shy",
      angerDelta: 14,
      shynessDelta: 30,
      popup: "💕",
      dialogueHint: "Á... má mềm lắm đó, đừng véo hoài mà~",
    },
  },
  tsundere: {
    pet_head: {
      ...DEFAULT_RULES.pet_head,
      emotion: "shy",
      joyDelta: 18,
      shynessDelta: 42,
      dialogueHint: "Hmph! Ai cho phép xoa đầu tùy tiện thế... nhưng cũng hơi thích.",
    },
    pinch_cheek: {
      ...DEFAULT_RULES.pinch_cheek,
      emotion: "pout",
      angerDelta: 48,
      popup: "💢",
      dialogueHint: "Bỏ tay ra ngay!! Giận tới nóc rồi đó nha!",
    },
  },
  shy: {
    pet_head: {
      ...DEFAULT_RULES.pet_head,
      emotion: "shy",
      shynessDelta: 48,
      dialogueHint: "Ưm... cậu dịu dàng quá, mặt ẻm nóng bừng rồi nè...",
    },
    pinch_cheek: {
      ...DEFAULT_RULES.pinch_cheek,
      emotion: "teary",
      angerDelta: 8,
      sadnessDelta: 38,
      popup: "💧",
      dialogueHint: "Huhu... đau nhẹ đó, đừng trêu ẻm mà...",
    },
  },
  energetic: {
    pet_head: {
      ...DEFAULT_RULES.pet_head,
      emotion: "happy",
      joyDelta: 32,
      squashIntensity: 0.24,
      earImpulse: 8.0,
      popup: "✨",
      dialogueHint: "Yeahhh!! Năng lượng tràn trề luôn!!",
    },
    pinch_cheek: {
      ...DEFAULT_RULES.pinch_cheek,
      emotion: "surprised",
      angerDelta: 12,
      joyDelta: 5,
      popup: "❗",
      dialogueHint: "Á haha, nhột muốn xỉu luôn nè!",
    },
  },
  sleepy: {
    pet_head: {
      ...DEFAULT_RULES.pet_head,
      emotion: "sleepy",
      joyDelta: 16,
      angerDelta: -30,
      popup: "Zzz",
      squashIntensity: 0.08,
      earImpulse: 2.0,
      dialogueHint: "Zzz... êm quá... sắp ngủ mất rồi...",
    },
    pinch_cheek: {
      ...DEFAULT_RULES.pinch_cheek,
      emotion: "pout",
      angerDelta: 34,
      popup: "💢",
      dialogueHint: "Đang mơ ăn bánh mà... sao lại véo má...",
    },
  },
};

export function resolvePersonalityReaction(
  trait: PersonalityTrait,
  interaction: InteractionType
): ReactionRule {
  return TRAIT_OVERRIDES[trait]?.[interaction] ?? DEFAULT_RULES[interaction];
}
