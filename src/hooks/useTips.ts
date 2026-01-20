import { useState, useEffect, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { SwingTip, ShotCategory } from '../types';
import { loadTips, saveTips } from '../utils/storage';
import { logger } from '../utils/logger';

const CONTEXT = 'useTips';

export function useTips() {
  const [tips, setTips] = useState<SwingTip[]>(() => {
    logger.debug(CONTEXT, 'Initializing tips from storage');
    return loadTips();
  });
  const initialTipsRef = useRef<string | null>(null);

  // Store initial tips JSON to compare against
  useEffect(() => {
    if (initialTipsRef.current === null) {
      initialTipsRef.current = JSON.stringify(tips);
      logger.debug(CONTEXT, 'Stored initial tips snapshot');
    }
  }, []);

  // Save tips when they change (but not on initial load)
  useEffect(() => {
    const currentTipsJson = JSON.stringify(tips);

    // Skip if this is the initial load (tips haven't changed from loaded state)
    if (initialTipsRef.current === null) {
      logger.debug(CONTEXT, 'Skipping save - initial ref not set yet');
      return;
    }

    if (currentTipsJson === initialTipsRef.current) {
      logger.debug(CONTEXT, 'Skipping save - tips unchanged from initial load');
      return;
    }

    logger.info(CONTEXT, `Saving ${tips.length} tips to storage`);
    saveTips(tips);
    // Update the ref so subsequent identical states don't re-save
    initialTipsRef.current = currentTipsJson;
  }, [tips]);

  const addTip = useCallback((text: string, category: ShotCategory, priority: number = 3) => {
    logger.info(CONTEXT, 'Adding new tip', { category, priority, textLength: text.length });
    const newTip: SwingTip = {
      id: uuidv4(),
      text,
      category,
      priority,
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usefulnessRating: 0
    };
    setTips(prev => [...prev, newTip]);
    logger.debug(CONTEXT, 'Tip added successfully', { id: newTip.id });
    return newTip;
  }, []);

  const updateTip = useCallback((id: string, updates: Partial<Omit<SwingTip, 'id' | 'createdAt'>>) => {
    logger.info(CONTEXT, 'Updating tip', { id, updates: Object.keys(updates) });
    setTips(prev => prev.map(tip =>
      tip.id === id
        ? { ...tip, ...updates, updatedAt: new Date().toISOString() }
        : tip
    ));
  }, []);

  const deleteTip = useCallback((id: string) => {
    logger.info(CONTEXT, 'Deleting tip', { id });
    setTips(prev => prev.filter(tip => tip.id !== id));
  }, []);

  const archiveTip = useCallback((id: string) => {
    logger.info(CONTEXT, 'Archiving tip', { id });
    updateTip(id, { isArchived: true });
  }, [updateTip]);

  const unarchiveTip = useCallback((id: string) => {
    logger.info(CONTEXT, 'Unarchiving tip', { id });
    updateTip(id, { isArchived: false });
  }, [updateTip]);

  const incrementUsefulness = useCallback((id: string) => {
    logger.debug(CONTEXT, 'Incrementing usefulness rating', { id });
    setTips(prev => prev.map(tip =>
      tip.id === id
        ? { ...tip, usefulnessRating: tip.usefulnessRating + 1, updatedAt: new Date().toISOString() }
        : tip
    ));
  }, []);

  const getTipsByCategory = useCallback((category: ShotCategory | 'all', includeArchived: boolean = false) => {
    return tips.filter(tip => {
      if (!includeArchived && tip.isArchived) return false;
      if (category === 'all') return true;
      return tip.category === category;
    });
  }, [tips]);

  const getTopTips = useCallback((category: ShotCategory | 'all', limit: number = 3) => {
    return getTipsByCategory(category)
      .sort((a, b) => {
        // Sort by priority first, then by usefulness rating
        if (b.priority !== a.priority) return b.priority - a.priority;
        return b.usefulnessRating - a.usefulnessRating;
      })
      .slice(0, limit);
  }, [getTipsByCategory]);

  const getMostUsefulTips = useCallback((limit: number = 10) => {
    return tips
      .filter(tip => !tip.isArchived && tip.usefulnessRating > 0)
      .sort((a, b) => b.usefulnessRating - a.usefulnessRating)
      .slice(0, limit);
  }, [tips]);

  return {
    tips,
    setTips,
    addTip,
    updateTip,
    deleteTip,
    archiveTip,
    unarchiveTip,
    incrementUsefulness,
    getTipsByCategory,
    getTopTips,
    getMostUsefulTips
  };
}
