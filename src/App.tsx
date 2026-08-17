import { useState, type FC } from 'react';
import GaragePage from './components/Garage/GaragePage';
import WinnersPage from './components/Winners/WinnersPage';
import './App.styles.css';

type View = 'garage' | 'winners';

const App: FC = () => {
  const [view, setView] = useState<View>('garage');

  return (
    <div className="app">
      <nav className="app__nav">
        <button
          type="button"
          className={view === 'garage' ? 'active' : ''}
          onClick={() => setView('garage')}
        >
          Garage
        </button>
        <button
          type="button"
          className={view === 'winners' ? 'active' : ''}
          onClick={() => setView('winners')}
        >
          Winners
        </button>
      </nav>
      {/* Both mounted, one hidden - preserves Garage/Winners state (page, inputs) on switch */}
      <div style={{ display: view === 'garage' ? 'block' : 'none' }}>
        <GaragePage />
      </div>
      <div style={{ display: view === 'winners' ? 'block' : 'none' }}>
        <WinnersPage />
      </div>
    </div>
  );
};

export default App;
