import { useState, useMemo } from 'react';
import type { SwingTip, ShotCategory } from '../types';
import { TipCard } from './TipCard';
import { AddTipForm } from './AddTipForm';
import { CategorySelector } from './CategorySelector';
import { Eye, EyeOff } from 'lucide-react';

interface ManageViewProps {
  tips: SwingTip[];
  onAdd: (text: string, category: ShotCategory, priority: number) => void;
  onUpdate: (id: string, updates: Partial<SwingTip>) => void;
  onDelete: (id: string) => void;
  onArchive: (id: string) => void;
  onUnarchive: (id: string) => void;
  onIncrementUsefulness: (id: string) => void;
}

export function ManageView({
  tips,
  onAdd,
  onUpdate,
  onDelete,
  onArchive,
  onUnarchive,
  onIncrementUsefulness
}: ManageViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<ShotCategory | 'all'>('all');
  const [showArchived, setShowArchived] = useState(false);

  const activeTips = useMemo(() => tips.filter(t => !t.isArchived), [tips]);
  const archivedTips = useMemo(() => tips.filter(t => t.isArchived), [tips]);

  const tipCounts = useMemo(() => {
    const source = showArchived ? archivedTips : activeTips;
    const counts: Record<ShotCategory | 'all', number> = {
      'all': source.length,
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

    source.forEach(tip => {
      counts[tip.category]++;
    });

    return counts;
  }, [activeTips, archivedTips, showArchived]);

  const displayedTips = useMemo(() => {
    const source = showArchived ? archivedTips : activeTips;
    const filtered = selectedCategory === 'all'
      ? source
      : source.filter(t => t.category === selectedCategory);

    return filtered.sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [activeTips, archivedTips, selectedCategory, showArchived]);

  return (
    <div className="manage-view">
      <div className="manage-header">
        <h2>Manage Tips</h2>
        <button
          onClick={() => setShowArchived(!showArchived)}
          className={`archive-toggle ${showArchived ? 'active' : ''}`}
        >
          {showArchived ? <EyeOff size={16} /> : <Eye size={16} />}
          {showArchived ? 'Hide Archived' : 'Show Archived'}
          {archivedTips.length > 0 && (
            <span className="archive-count">({archivedTips.length})</span>
          )}
        </button>
      </div>

      {!showArchived && <AddTipForm onAdd={onAdd} />}

      <CategorySelector
        selected={selectedCategory}
        onChange={setSelectedCategory}
        tipCounts={tipCounts}
      />

      <div className="tips-list">
        {displayedTips.length === 0 ? (
          <div className="empty-state">
            {showArchived ? (
              <p>No archived tips{selectedCategory !== 'all' ? ' in this category' : ''}.</p>
            ) : (
              <>
                <p>No tips yet{selectedCategory !== 'all' ? ' in this category' : ''}.</p>
                <p>Add your first tip above!</p>
              </>
            )}
          </div>
        ) : (
          displayedTips.map(tip => (
            <TipCard
              key={tip.id}
              tip={tip}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onArchive={onArchive}
              onUnarchive={onUnarchive}
              onIncrementUsefulness={onIncrementUsefulness}
            />
          ))
        )}
      </div>
    </div>
  );
}
