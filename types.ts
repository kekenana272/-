export enum RelativeType {
  KID = 'BearKid', // Level 1
  GRANDMA = 'Grandma', // Level 2
  AUNT = 'SevenAunt', // Level 3
  UNCLE = 'EightUncle', // Level 4
}

export interface RelativeProfile {
  id: RelativeType;
  name: string;
  avatar: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme';
  description: string;
  initialPrompt: string;
  openingLine: string;
  maxHp: number; // Face
  weaknessHint: string; // Innovation: Hint for the player
}

export interface ChatMessage {
  id: string;
  sender: 'player' | 'relative' | 'system';
  text: string;
  damageDealt?: number;
  isCrit?: boolean;
}

export interface BattleState {
  playerHp: number;
  relativeHp: number;
  maxPlayerHp: number;
  maxRelativeHp: number;
  turnCount: number;
  messages: ChatMessage[];
  status: 'intro' | 'active' | 'victory' | 'defeat';
}

export interface GeminiResponse {
  reply: string;
  damageToPlayer: number;
  damageToRelative: number;
  critMessage?: string;
  isBattleOver: boolean;
}

// --- New Features ---

export interface Award {
  id: string;
  title: string;
  description: string;
  icon: string;
  relativeId: RelativeType;
  dateEarned?: string;
}

export interface GameItem {
  id: string;
  name: string;
  icon: string;
  description: string;
  effectType: 'heal' | 'shield' | 'crit_boost';
  value: number; // Heal amount or multiplier
  quantity: number;
}

export interface PlayerProgress {
  unlockedLevels: RelativeType[]; // Which relatives are available
  completedLevels: RelativeType[];
  awards: Award[];
  inventory: GameItem[];
}
