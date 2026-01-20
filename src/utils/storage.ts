import type { SwingTip } from '../types';

const STORAGE_KEY = 'golf-swing-tips';

export function loadTips(): SwingTip[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to load tips:', error);
  }
  return [];
}

export function saveTips(tips: SwingTip[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tips));
  } catch (error) {
    console.error('Failed to save tips:', error);
  }
}

export function exportTips(tips: SwingTip[]): string {
  return JSON.stringify(tips, null, 2);
}

export function importTips(json: string): SwingTip[] | null {
  try {
    const parsed = JSON.parse(json);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch (error) {
    console.error('Failed to import tips:', error);
  }
  return null;
}
