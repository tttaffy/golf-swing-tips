import { useState, useMemo } from 'react';
import type { SwingTip, ShotCategory } from '../types';
import { CATEGORY_LABELS, CATEGORY_ICONS } from '../types';
import { TipCard } from './TipCard';
import { CategorySelector } from './CategorySelector';
import { ChevronLeft, Shuffle } from 'lucide-react';

interface PracticeViewProps {
  tips: SwingTip[];
  onIncrementUsefulness: (id: string) => void;
}

export function PracticeView({ tips, onIncrementUsefulness }: PracticeViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<ShotCategory | 'all'>('all');
  const [showingTips, setShowingTips] = useState(false);
  const [shuffledTips, setShuffledTips] = useState<SwingTip[]>([]);

  const activeTips = useMemo(() => {
    return tips.filter(t => !t.isArchived);
  }, [tips]);

  const tipCounts = useMemo(() => {
    const counts: Record<ShotCategory | 'all', number> = {
      'all': activeTips.length,
      'driver': 0,
      'fairway-wood': 0,
      'hybrid': 0,
      'long-iron': 0,
      'mid-iron': 0,
      'short-iron': 0,
      'wedge': 0,
      'chip': 0,
      'pitch': 0,
      'bunker': 0,
      'putt': 0,
      'general': 0
    };

    activeTips.forEach(tip => {
      counts[tip.category]++;
    });

    return counts;
  }, [activeTips]);

  const filteredTips = useMemo(() => {
    if (selectedCategory === 'all') return activeTips;
    return activeTips.filter(t => t.category === selectedCategory);
  }, [activeTips, selectedCategory]);

  const sortedTips = useMemo(() => {
    return [...filteredTips].sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      return b.usefulnessRating - a.usefulnessRating;
    });
  }, [filteredTips]);

  const handleShowTips = () => {
    setShuffledTips(sortedTips);
    setShowingTips(true);
  };

  const handleShuffle = () => {
    const shuffled = [...sortedTips];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setShuffledTips(shuffled);
  };

  const handleBack = () => {
    setShowingTips(false);
  };

  if (showingTips) {
    return (
      <div className="practice-tips-view">
        <div className="practice-header">
          <button onClick={handleBack} className="back-btn">
            <ChevronLeft size={20} /> Back
          </button>
          <h2>
            {selectedCategory === 'all'
              ? 'All Tips'
              : `${CATEGORY_ICONS[selectedCategory]} ${CATEGORY_LABELS[selectedCategory]}`}
          </h2>
          <button onClick={handleShuffle} className="shuffle-btn">
            <Shuffle size={18} />
          </button>
        </div>

        {shuffledTips.length === 0 ? (
          <div className="empty-state">
            <p>No tips for this category yet.</p>
            <p>Add some tips in the Manage view!</p>
          </div>
        ) : (
          <div className="tips-list">
            {shuffledTips.map(tip => (
              <TipCard
                key={tip.id}
                tip={tip}
                onUpdate={() => {}}
                onDelete={() => {}}
                onArchive={() => {}}
                onUnarchive={() => {}}
                onIncrementUsefulness={onIncrementUsefulness}
                isPracticeMode={true}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="practice-view">
      <div className="practice-intro">
        <h2>🏌️ Ready to Practice?</h2>
        <p>Select the type of shot you're about to take, and we'll show you your most important tips.</p>
      </div>

      <CategorySelector
        selected={selectedCategory}
        onChange={setSelectedCategory}
        tipCounts={tipCounts}
      />

      <button
        onClick={handleShowTips}
        className="show-tips-btn"
        disabled={filteredTips.length === 0}
      >
        Show {filteredTips.length} Tip{filteredTips.length !== 1 ? 's' : ''}
      </button>
    </div>
  );
}
