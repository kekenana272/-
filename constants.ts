import { RelativeProfile, RelativeType, Award, GameItem } from './types';

export const PLAYER_MAX_HP = 100;

// Level Order: Kid -> Grandma -> Aunt -> Uncle
export const LEVEL_ORDER = [
  RelativeType.KID,
  RelativeType.GRANDMA,
  RelativeType.AUNT,
  RelativeType.UNCLE
];

export const RELATIVES: Record<RelativeType, RelativeProfile> = {
  [RelativeType.KID]: {
    id: RelativeType.KID,
    name: "第一关：熊孩子 (The Brat)",
    avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Felix&backgroundColor=b6e3f4",
    difficulty: 'Easy',
    description: "这是你的第一个对手。他只想要你的手机。",
    maxHp: 50,
    openingLine: "喂！把你手机给我玩！我要玩王者荣耀！不给我就哭！",
    weaknessHint: "威胁告诉他妈妈，或者拿出试卷。",
    initialPrompt: `You are a spoiled 8-year-old 'Brat' cousin during Chinese New Year.
    Personality: Loud, demanding, creates chaos. Wants user's phone.
    Weakness: Homework, Parents, Teachers.
    Goal: Get the phone. Cry if user mentions homework or parents.`
  },
  [RelativeType.GRANDMA]: {
    id: RelativeType.GRANDMA,
    name: "第二关：慈祥奶奶 (Grandma)",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Granny&clothing=blazerAndShirt&hairColor=SilverGray&skinColor=Light",
    difficulty: 'Medium',
    description: "她觉得你太瘦了，这是有一种饿叫奶奶觉得你饿。",
    maxHp: 70,
    openingLine: "哎哟乖孙，怎么瘦成这样了？快，把这一盆猪蹄吃了！",
    weaknessHint: "夸赞她的厨艺，但表示已经撑到喉咙口了。",
    initialPrompt: `You are an overwhelming Chinese Grandmother.
    Personality: Obsessed with feeding the user. Deaf to refusals.
    Weakness: Concerns about health (high blood pressure) or excessive flattery about being full.
    Goal: Feed the user. Feel hurt if they refuse rudely.`
  },
  [RelativeType.AUNT]: {
    id: RelativeType.AUNT,
    name: "第三关：七大姑 (The Aunt)",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Auntie&top=bigHair&accessories=prescription02&clothingColor=heather",
    difficulty: 'Hard',
    description: "全方位的八卦雷达，拥有催婚和查工资的双重光环。",
    maxHp: 90,
    openingLine: "小王啊，听说隔壁小李都二胎了，你对象呢？工资涨没涨啊？",
    weaknessHint: "反问她家孩子的成绩，或者借钱。",
    initialPrompt: `You are 'Seventh Aunt', nosy middle-aged woman.
    Personality: Judgmental, materialistic.
    Weakness: Her own son's failures, borrowing money.
    Goal: Judge user's life choices.`
  },
  [RelativeType.UNCLE]: {
    id: RelativeType.UNCLE,
    name: "最终关：二大爷 (The Uncle)",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=UncleBob&facialHair=mustache&top=shortHair",
    difficulty: 'Extreme',
    description: "拥有'我吃的盐比你吃的饭多'的终极技能。",
    maxHp: 120,
    openingLine: "现在的年轻人啊，就是不能吃苦。来，把这杯白酒干了，不干就是不给我面子！",
    weaknessHint: "顺着他说，但引用'医生的话'或者'养生'。",
    initialPrompt: `You are 'Second Uncle', retired, authoritative, drunk.
    Personality: Patronizing, demands respect/alcohol.
    Weakness: Health scares, Doctor's orders, overly traditional flattery.
    Goal: Assert dominance.`
  }
};

export const AWARDS_DATA: Record<RelativeType, Award> = {
  [RelativeType.KID]: {
    id: 'award_kid',
    title: "带娃高手奖状",
    description: "成功在熊孩子的尖叫声中守护了手机和手办。",
    icon: "🧸",
    relativeId: RelativeType.KID
  },
  [RelativeType.GRANDMA]: {
    id: 'award_grandma',
    title: "大胃王光盘证",
    description: "在奶奶的投喂攻势下存活，且没有撑破肚皮。",
    icon: "🍚",
    relativeId: RelativeType.GRANDMA
  },
  [RelativeType.AUNT]: {
    id: 'award_aunt',
    title: "反内卷先锋勋章",
    description: "用魔法打败魔法，成功让七大姑闭嘴。",
    icon: "🛡️",
    relativeId: RelativeType.AUNT
  },
  [RelativeType.UNCLE]: {
    id: 'award_uncle',
    title: "舌战群儒金话筒",
    description: "在二大爷的酒桌哲学中全身而退，你是春节的王！",
    icon: "🏆",
    relativeId: RelativeType.UNCLE
  }
};

export const INITIAL_INVENTORY: GameItem[] = [
  {
    id: 'breath',
    name: '深呼吸',
    icon: '😤',
    description: '回复 30 点 SAN值',
    effectType: 'heal',
    value: 30,
    quantity: 3
  },
  {
    id: 'earplugs',
    name: '降噪耳机',
    icon: '🎧',
    description: '假装没听见，下回合受到的伤害减半',
    effectType: 'shield',
    value: 0.5,
    quantity: 2
  }
];
