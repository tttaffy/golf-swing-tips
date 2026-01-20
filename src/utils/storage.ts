import type { SwingTip } from '../types';
import { logger } from './logger';

const STORAGE_KEY = 'golf-swing-tips';
const CONTEXT = 'Storage';

export function loadTips(): SwingTip[] {
  logger.debug(CONTEXT, 'Loading tips from localStorage');
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const tips = JSON.parse(stored);
      logger.info(CONTEXT, `Loaded ${tips.length} tips from storage`);
      return tips;
    }
    logger.debug(CONTEXT, 'No tips found in storage');
  } catch (error) {
    logger.error(CONTEXT, 'Failed to load tips', error);
  }
  return [];
}

export function saveTips(tips: SwingTip[]): void {
  logger.debug(CONTEXT, `Saving ${tips.length} tips to localStorage`);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tips));
    logger.info(CONTEXT, `Successfully saved ${tips.length} tips`);
  } catch (error) {
    logger.error(CONTEXT, 'Failed to save tips', error);
  }
}

export function exportTips(tips: SwingTip[]): string {
  logger.info(CONTEXT, `Exporting ${tips.length} tips`);
  return JSON.stringify(tips, null, 2);
}

export function importTips(json: string): SwingTip[] | null {
  logger.debug(CONTEXT, 'Attempting to import tips from JSON');
  try {
    const parsed = JSON.parse(json);
    if (Array.isArray(parsed)) {
      logger.info(CONTEXT, `Successfully imported ${parsed.length} tips`);
      return parsed;
    }
    logger.warn(CONTEXT, 'Import failed: parsed data is not an array');
  } catch (error) {
    logger.error(CONTEXT, 'Failed to import tips', error);
  }
  return null;
}
