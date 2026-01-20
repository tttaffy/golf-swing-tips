import type { ShotCategory } from '../types';
import { CATEGORY_LABELS, CATEGORY_ICONS } from '../types';

interface CategorySelectorProps {
  selected: ShotCategory | 'all';
  onChange: (category: ShotCategory | 'all') => void;
  tipCounts?: Record<ShotCategory | 'all', number>;
}

export function CategorySelector({ selected, onChange, tipCounts }: CategorySelectorProps) {
  const categories: (ShotCategory | 'all')[] = [
    'all',
    'driver',
    'fairway-wood',
    'hybrid',
    'long-iron',
    'mid-iron',
    'short-iron',
    'wedge',
    'chip',
    'pitch',
    'bunker',
    'putt',
    'general'
  ];

  return (
    <div className="category-selector">
      <h3>Select Shot Type</h3>
      <div className="category-grid">
        {categories.map((cat) => {
          const count = tipCounts?.[cat] ?? 0;
          const label = cat === 'all' ? 'All Tips' : CATEGORY_LABELS[cat as ShotCategory];
          const icon = cat === 'all' ? '📋' : CATEGORY_ICONS[cat as ShotCategory];

          return (
            <button
              key={cat}
              className={`category-btn ${selected === cat ? 'active' : ''} ${count === 0 && cat !== 'all' ? 'empty' : ''}`}
              onClick={() => onChange(cat)}
            >
              <span className="category-icon">{icon}</span>
              <span className="category-label">{label}</span>
              {tipCounts && (
                <span className="category-count">{count}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
