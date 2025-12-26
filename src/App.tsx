import { useEffect } from 'react';
import ConnectionStatus from './components/Controls/ConnectionStatus';
import ConfigPanel from './components/Controls/ConfigPanel';
import SatelliteChart from './components/Graph/SatelliteChart';
import { useAppDispatch } from './store/hooks';
import { fetchConfig } from './store/config/configSlice';
import './App.css';

function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(fetchConfig()).catch(err => {
      console.error('Failed to fetch initial config:', err);
    });
  }, [dispatch]);

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>GPS Measurement Visualization</h1>
      </header>

      <main className="app-main">
        <div className="chart-container">
          <SatelliteChart />
        </div>

        <div className="control-panel">
          <ConnectionStatus />
          <ConfigPanel />
        </div>
      </main>
    </div>
  );
}

export default App;
