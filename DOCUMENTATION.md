# Golf Swing Tips - Technical Documentation

## Overview

Golf Swing Tips is a Progressive Web App (PWA) built with React + TypeScript + Vite. It helps golfers manage and recall their swing tips during practice and play.

---

## Project Structure

```
golf-swing-tips/
├── public/                  # Static assets (PWA icons)
├── src/
│   ├── components/          # React UI components
│   │   ├── AddTipForm.tsx   # Form for creating new tips
│   │   ├── CategorySelector.tsx  # Shot type grid selector
│   │   ├── InsightsView.tsx # Analytics + AI insights page
│   │   ├── ManageView.tsx   # CRUD interface for tips
│   │   ├── PracticeView.tsx # Pre-shot tip viewer
│   │   └── TipCard.tsx      # Individual tip display/edit
│   ├── hooks/
│   │   └── useTips.ts       # Custom hook for tip state management
│   ├── types/
│   │   └── index.ts         # TypeScript type definitions
│   ├── utils/
│   │   ├── logger.ts        # Debug logging utility
│   │   └── storage.ts       # localStorage persistence
│   ├── App.tsx              # Main app component + routing
│   └── App.css              # All styles
├── .env                     # Environment variables (gitignored)
├── index.html               # Entry point with PWA meta tags
└── vite.config.ts           # Vite + PWA plugin config
```

---

## Data Model

### SwingTip

The core data structure stored in localStorage:

```typescript
interface SwingTip {
  id: string;              // UUID v4
  text: string;            // The tip content
  category: ShotCategory;  // Shot type (driver, putt, etc.)
  priority: number;        // 1-5 stars (5 = highest)
  isArchived: boolean;     // Hidden from active views
  createdAt: string;       // ISO timestamp
  updatedAt: string;       // ISO timestamp
  usefulnessRating: number; // Counter for "This helped!" clicks
}
```

### ShotCategory

12 predefined shot types:

```typescript
type ShotCategory =
  | 'driver' | 'fairway-wood' | 'hybrid'
  | 'long-iron' | 'mid-iron' | 'short-iron'
  | 'wedge' | 'chip' | 'pitch'
  | 'bunker' | 'putt' | 'general';
```

Each category has a label (`CATEGORY_LABELS`) and emoji icon (`CATEGORY_ICONS`) defined in `types/index.ts`.

---

## Core Components

### App.tsx

The root component that:
- Initializes the `useTips` hook for state management
- Manages view navigation (practice/manage/insights)
- Renders the bottom navigation bar
- Passes tip operations to child views

### useTips Hook (`hooks/useTips.ts`)

Central state management using React hooks:

```typescript
const {
  tips,                    // All tips array
  addTip,                  // Create new tip
  updateTip,               // Modify existing tip
  deleteTip,               // Remove tip
  archiveTip,              // Move to archive
  unarchiveTip,            // Restore from archive
  incrementUsefulness,     // +1 to usefulness counter
  getTipsByCategory,       // Filter by shot type
  getTopTips,              // Get highest priority tips
  getMostUsefulTips        // Get most helpful tips
} = useTips();
```

**Persistence**: Tips are loaded from localStorage on mount and saved whenever the `tips` array changes.

### PracticeView

The main view for on-course use:

1. **Category Selection**: Grid of shot types showing tip counts
2. **Show Tips**: Displays filtered tips sorted by priority + usefulness
3. **Helpful Button**: Increments `usefulnessRating` to track what works
4. **Shuffle**: Randomize tip order for variety

### ManageView

CRUD interface for tip management:

1. **AddTipForm**: Expandable form with text, category, priority inputs
2. **Category Filter**: Same grid selector to filter displayed tips
3. **Archive Toggle**: Switch between active and archived tips
4. **TipCard**: Each tip can be edited, archived, or deleted

### TipCard

Displays a single tip with two modes:

**View Mode**:
- Category badge + priority stars
- Tip text
- Usefulness badge (if rated)
- Action buttons (edit/archive/delete)

**Edit Mode**:
- Textarea for text
- Category dropdown
- Priority button selector
- Save/Cancel buttons

### InsightsView

Analytics and AI coaching:

**Local Analysis** (no API needed):
- Stats: active tips, proven helpful, total helps
- Pattern detection: most improved category
- Suggestions: categories needing tips
- Focus areas: high-priority tips summary

**AI Insights** (requires OpenAI API key in `.env`):
- Uses API key from `VITE_OPENAI_API_KEY` environment variable
- Analyzes top 15 tips (prioritizes tips marked as helpful, falls back to all tips by priority)
- Sends to GPT-4o-mini for personalized coaching advice
- Returns pattern analysis, suggestions, and focus thoughts

---

## State Flow

```
User Action → Component Handler → useTips Method → State Update → localStorage Save
                                                         ↓
                                                   Re-render
```

Example: Adding a tip
1. User fills AddTipForm and clicks "Add Tip"
2. `handleSubmit` calls `onAdd(text, category, priority)`
3. `addTip` in useTips creates new SwingTip object
4. `setTips` updates state, triggering useEffect
5. `saveTips` persists to localStorage
6. ManageView re-renders showing new tip

---

## Styling

All styles are in `App.css` using:

- CSS Variables for theming (green golf theme)
- Mobile-first responsive design
- Safe area insets for iPhone notch/home indicator
- Flexbox/Grid layouts

Key CSS variables:
```css
--primary-color: #1a472a;    /* Dark green */
--accent-color: #4ade80;     /* Light green */
--warning: #f59e0b;          /* Priority stars */
--success: #22c55e;          /* Helpful button */
--danger: #ef4444;           /* Delete button */
```

---

## PWA Configuration

`vite.config.ts` uses `vite-plugin-pwa`:

- **Service Worker**: Auto-generated workbox SW for offline support
- **Web Manifest**: App name, icons, theme colors
- **Install Prompt**: Add to home screen capability

`index.html` includes iOS-specific meta tags:
- `apple-mobile-web-app-capable`: Standalone mode
- `apple-mobile-web-app-status-bar-style`: Dark status bar
- `viewport-fit=cover`: Edge-to-edge display

---

## Key Files Reference

| File | Purpose |
|------|---------|
| `types/index.ts` | Type definitions + category mappings |
| `utils/storage.ts` | localStorage read/write helpers |
| `utils/logger.ts` | Debug logging utility |
| `hooks/useTips.ts` | All tip CRUD operations |
| `App.tsx` | View routing + state initialization |
| `App.css` | Complete stylesheet |
| `vite.config.ts` | Build + PWA configuration |

---

## Environment Configuration

Create a `.env` file in the project root (gitignored by default):

```bash
VITE_OPENAI_API_KEY=sk-your-api-key-here
```

The `VITE_` prefix is required for Vite to expose the variable to client-side code.

---

## Logging

The app includes a debug logging utility (`utils/logger.ts`) for troubleshooting:

**Log Levels**: `debug`, `info`, `warn`, `error`

**Features**:
- Timestamps on all entries
- Persists logs to localStorage (max 500 entries)
- Auto-enabled in development mode
- Context-based filtering

**Usage in code**:
```typescript
import { logger } from './utils/logger';

logger.debug('Component', 'Debug message', { optional: 'data' });
logger.info('Component', 'Info message');
logger.warn('Component', 'Warning message');
logger.error('Component', 'Error message', error);
```

**Browser console commands**:
```javascript
// View all logs
logger.getLogs()

// Export logs as JSON
logger.exportLogs()

// Clear logs
logger.clearLogs()

// Enable/disable logging
logger.setEnabled(true)

// Set minimum log level
logger.setMinLevel('info')
```

---

## Running the App

**Development**:
```bash
npm run dev
# Opens at http://localhost:5173
```

**Production Build**:
```bash
npm run build
# Output in dist/ folder
```

**Preview Production**:
```bash
npm run preview
```

---

## Adding New Features

### New Shot Category
1. Add to `ShotCategory` type in `types/index.ts`
2. Add label to `CATEGORY_LABELS`
3. Add icon to `CATEGORY_ICONS`
4. Update `tipCounts` objects in views (add initial `0` value)

### New Tip Field
1. Add to `SwingTip` interface in `types/index.ts`
2. Initialize in `addTip` function in `useTips.ts`
3. Update TipCard to display/edit the field
4. Update AddTipForm if needed

### New View
1. Create component in `components/`
2. Add to view type in `App.tsx`
3. Add navigation button in `app-nav`
4. Add conditional render in `app-main`
