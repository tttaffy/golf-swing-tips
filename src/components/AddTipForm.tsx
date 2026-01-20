import { useState } from 'react';
import type { ShotCategory } from '../types';
import { CATEGORY_LABELS, CATEGORY_ICONS } from '../types';
import { Plus, Star } from 'lucide-react';

interface AddTipFormProps {
  onAdd: (text: string, category: ShotCategory, priority: number) => void;
}

export function AddTipForm({ onAdd }: AddTipFormProps) {
  const [text, setText] = useState('');
  const [category, setCategory] = useState<ShotCategory>('general');
  const [priority, setPriority] = useState(3);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    onAdd(text.trim(), category, priority);
    setText('');
    setPriority(3);
    setIsExpanded(false);
  };

  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className="add-tip-button"
      >
        <Plus size={20} /> Add New Tip
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="add-tip-form">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter your swing tip..."
        rows={3}
        autoFocus
      />

      <div className="form-row">
        <label>Shot Type:</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as ShotCategory)}
        >
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {CATEGORY_ICONS[key as ShotCategory]} {label}
            </option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <label>Priority:</label>
        <div className="priority-selector">
          {[1, 2, 3, 4, 5].map((p) => (
            <button
              key={p}
              type="button"
              className={`priority-btn ${priority === p ? 'active' : ''}`}
              onClick={() => setPriority(p)}
            >
              <Star size={16} className={priority >= p ? 'filled' : ''} />
            </button>
          ))}
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="submit-btn" disabled={!text.trim()}>
          <Plus size={16} /> Add Tip
        </button>
        <button
          type="button"
          onClick={() => setIsExpanded(false)}
          className="cancel-btn"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
