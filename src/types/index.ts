export type ShotCategory =
  | 'driver'
  | 'fairway-wood'
  | 'hybrid'
  | 'long-iron'
  | 'mid-iron'
  | 'short-iron'
  | 'wedge'
  | 'chip'
  | 'pitch'
  | 'bunker'
  | 'putt'
  | 'general';

export interface SwingTip {
  id: string;
  text: string;
  category: ShotCategory;
  priority: number; // 1-5, where 5 is highest priority
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  usefulnessRating: number; // How many times user marked it as helpful
}

export interface AppState {
  tips: SwingTip[];
  selectedCategory: ShotCategory | 'all';
  showArchived: boolean;
  view: 'manage' | 'practice' | 'insights';
}

export const CATEGORY_LABELS: Record<ShotCategory, string> = {
  'driver': 'Driver',
  'fairway-wood': 'Fairway Wood',
  'hybrid': 'Hybrid',
  'long-iron': 'Long Iron (3-5)',
  'mid-iron': 'Mid Iron (6-7)',
  'short-iron': 'Short Iron (8-9)',
  'wedge': 'Wedge',
  'chip': 'Chip',
  'pitch': 'Pitch',
  'bunker': 'Bunker',
  'putt': 'Putt',
  'general': 'General'
};

export const CATEGORY_ICONS: Record<ShotCategory, string> = {
  'driver': '🏌️',
  'fairway-wood': '🌲',
  'hybrid': '🔀',
  'long-iron': '📏',
  'mid-iron': '⚡',
  'short-iron': '🎯',
  'wedge': '⛳',
  'chip': '🥏',
  'pitch': '🎾',
  'bunker': '🏖️',
  'putt': '🕳️',
  'general': '⭐'
};
