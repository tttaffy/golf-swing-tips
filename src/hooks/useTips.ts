import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { SwingTip, ShotCategory } from '../types';
import { loadTips, saveTips } from '../utils/storage';

export function useTips() {
  const [tips, setTips] = useState<SwingTip[]>([]);

  useEffect(() => {
    setTips(loadTips());
  }, []);

  useEffect(() => {
    if (tips.length > 0 || loadTips().length > 0) {
      saveTips(tips);
    }
  }, [tips]);

  const addTip = useCallback((text: string, category: ShotCategory, priority: number = 3) => {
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
    return newTip;
  }, []);

  const updateTip = useCallback((id: string, updates: Partial<Omit<SwingTip, 'id' | 'createdAt'>>) => {
    setTips(prev => prev.map(tip =>
      tip.id === id
        ? { ...tip, ...updates, updatedAt: new Date().toISOString() }
        : tip
    ));
  }, []);

  const deleteTip = useCallback((id: string) => {
    setTips(prev => prev.filter(tip => tip.id !== id));
  }, []);

  const archiveTip = useCallback((id: string) => {
    updateTip(id, { isArchived: true });
  }, [updateTip]);

  const unarchiveTip = useCallback((id: string) => {
    updateTip(id, { isArchived: false });
  }, [updateTip]);

  const incrementUsefulness = useCallback((id: string) => {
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
