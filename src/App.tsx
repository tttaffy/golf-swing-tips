import { useState } from 'react';
import { useTips } from './hooks/useTips';
import { ManageView } from './components/ManageView';
import { PracticeView } from './components/PracticeView';
import { InsightsView } from './components/InsightsView';
import { ClipboardList, Target, Sparkles } from 'lucide-react';
import './App.css';

type View = 'manage' | 'practice' | 'insights';

function App() {
  const [currentView, setCurrentView] = useState<View>('practice');
  const {
    tips,
    addTip,
    updateTip,
    deleteTip,
    archiveTip,
    unarchiveTip,
    incrementUsefulness
  } = useTips();

  return (
    <div className="app">
      <header className="app-header">
        <h1>⛳ Golf Swing Tips</h1>
      </header>

      <main className="app-main">
        {currentView === 'manage' && (
          <ManageView
            tips={tips}
            onAdd={addTip}
            onUpdate={updateTip}
            onDelete={deleteTip}
            onArchive={archiveTip}
            onUnarchive={unarchiveTip}
            onIncrementUsefulness={incrementUsefulness}
          />
        )}
        {currentView === 'practice' && (
          <PracticeView
            tips={tips}
            onIncrementUsefulness={incrementUsefulness}
          />
        )}
        {currentView === 'insights' && (
          <InsightsView tips={tips} />
        )}
      </main>

      <nav className="app-nav">
        <button
          className={`nav-btn ${currentView === 'practice' ? 'active' : ''}`}
          onClick={() => setCurrentView('practice')}
        >
          <Target size={20} />
          <span>Practice</span>
        </button>
        <button
          className={`nav-btn ${currentView === 'manage' ? 'active' : ''}`}
          onClick={() => setCurrentView('manage')}
        >
          <ClipboardList size={20} />
          <span>Manage</span>
        </button>
        <button
          className={`nav-btn ${currentView === 'insights' ? 'active' : ''}`}
          onClick={() => setCurrentView('insights')}
        >
          <Sparkles size={20} />
          <span>Insights</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
