import { useState } from 'react';
import type { SwingTip, ShotCategory } from '../types';
import { CATEGORY_LABELS, CATEGORY_ICONS } from '../types';
import { Star, Archive, ArchiveRestore, Trash2, Edit2, Check, X, ThumbsUp } from 'lucide-react';

interface TipCardProps {
  tip: SwingTip;
  onUpdate: (id: string, updates: Partial<SwingTip>) => void;
  onDelete: (id: string) => void;
  onArchive: (id: string) => void;
  onUnarchive: (id: string) => void;
  onIncrementUsefulness: (id: string) => void;
  isPracticeMode?: boolean;
}

export function TipCard({
  tip,
  onUpdate,
  onDelete,
  onArchive,
  onUnarchive,
  onIncrementUsefulness,
  isPracticeMode = false
}: TipCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(tip.text);
  const [editPriority, setEditPriority] = useState(tip.priority);
  const [editCategory, setEditCategory] = useState(tip.category);

  const handleSave = () => {
    onUpdate(tip.id, {
      text: editText,
      priority: editPriority,
      category: editCategory
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditText(tip.text);
    setEditPriority(tip.priority);
    setEditCategory(tip.category);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="tip-card editing">
        <textarea
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          className="edit-textarea"
          rows={3}
        />
        <div className="edit-controls">
          <div className="edit-row">
            <label>Category:</label>
            <select
              value={editCategory}
              onChange={(e) => setEditCategory(e.target.value as ShotCategory)}
            >
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {CATEGORY_ICONS[key as ShotCategory]} {label}
                </option>
              ))}
            </select>
          </div>
          <div className="edit-row">
            <label>Priority:</label>
            <div className="priority-selector">
              {[1, 2, 3, 4, 5].map((p) => (
                <button
                  key={p}
                  className={`priority-btn ${editPriority === p ? 'active' : ''}`}
                  onClick={() => setEditPriority(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="edit-actions">
            <button onClick={handleSave} className="save-btn">
              <Check size={16} /> Save
            </button>
            <button onClick={handleCancel} className="cancel-btn">
              <X size={16} /> Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`tip-card ${tip.isArchived ? 'archived' : ''} ${isPracticeMode ? 'practice-mode' : ''}`}>
      <div className="tip-header">
        <span className="category-badge">
          {CATEGORY_ICONS[tip.category]} {CATEGORY_LABELS[tip.category]}
        </span>
        <div className="priority-stars">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              size={14}
              className={i < tip.priority ? 'star-filled' : 'star-empty'}
            />
          ))}
        </div>
      </div>

      <p className="tip-text">{tip.text}</p>

      {tip.usefulnessRating > 0 && (
        <div className="usefulness-badge">
          <ThumbsUp size={12} /> Helped {tip.usefulnessRating} time{tip.usefulnessRating !== 1 ? 's' : ''}
        </div>
      )}

      <div className="tip-actions">
        {isPracticeMode ? (
          <button
            onClick={() => onIncrementUsefulness(tip.id)}
            className="helpful-btn"
          >
            <ThumbsUp size={16} /> This helped!
          </button>
        ) : (
          <>
            <button onClick={() => setIsEditing(true)} className="icon-btn" title="Edit">
              <Edit2 size={16} />
            </button>
            {tip.isArchived ? (
              <button onClick={() => onUnarchive(tip.id)} className="icon-btn" title="Restore">
                <ArchiveRestore size={16} />
              </button>
            ) : (
              <button onClick={() => onArchive(tip.id)} className="icon-btn" title="Archive">
                <Archive size={16} />
              </button>
            )}
            <button onClick={() => onDelete(tip.id)} className="icon-btn danger" title="Delete">
              <Trash2 size={16} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
