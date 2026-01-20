import { useState, useEffect } from 'react';
import { useTips } from './hooks/useTips';
import { ManageView } from './components/ManageView';
import { PracticeView } from './components/PracticeView';
import { InsightsView } from './components/InsightsView';
import { ClipboardList, Target, Sparkles } from 'lucide-react';
import { logger } from './utils/logger';
import './App.css';

type View = 'manage' | 'practice' | 'insights';
const CONTEXT = 'App';

function App() {
  const [currentView, setCurrentView] = useState<View>('practice');

  useEffect(() => {
    logger.info(CONTEXT, 'App initialized', {
      userAgent: navigator.userAgent,
      screenSize: `${window.innerWidth}x${window.innerHeight}`,
    });
  }, []);

  const handleViewChange = (view: View) => {
    logger.info(CONTEXT, 'View changed', { from: currentView, to: view });
    setCurrentView(view);
  };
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
          onClick={() => handleViewChange('practice')}
        >
          <Target size={20} />
          <span>Practice</span>
        </button>
        <button
          className={`nav-btn ${currentView === 'manage' ? 'active' : ''}`}
          onClick={() => handleViewChange('manage')}
        >
          <ClipboardList size={20} />
          <span>Manage</span>
        </button>
        <button
          className={`nav-btn ${currentView === 'insights' ? 'active' : ''}`}
          onClick={() => handleViewChange('insights')}
        >
          <Sparkles size={20} />
          <span>Insights</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
