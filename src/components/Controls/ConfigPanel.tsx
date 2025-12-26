import { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { updateEmulatorConfig } from '../../store/config/configSlice';
import {
  DEFAULT_ZONE_SIZE,
  DEFAULT_MESSAGE_FREQUENCY,
  DEFAULT_SATELLITE_SPEED,
  DEFAULT_OBJECT_SPEED
} from '../../constants';

const ConfigPanel = () => {
  const dispatch = useAppDispatch();
  const config = useAppSelector(state => state.config);

  const [localConfig, setLocalConfig] = useState({
    emulationZoneSize: config.emulationZoneSize,
    messageFrequency: config.messageFrequency,
    satelliteSpeed: config.satelliteSpeed,
    objectSpeed: config.objectSpeed
  });

  useEffect(() => {
    setLocalConfig({
      emulationZoneSize: config.emulationZoneSize,
      messageFrequency: config.messageFrequency,
      satelliteSpeed: config.satelliteSpeed,
      objectSpeed: config.objectSpeed
    });
  }, [config]);

  const handleChange = (field: string, value: string) => {
    setLocalConfig(prev => ({
      ...prev,
      [field]: parseFloat(value) || 0
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const configToSend = {
      ...localConfig,
      emulationZoneSize: {
        width: localConfig.emulationZoneSize,
        height: localConfig.emulationZoneSize
      }
    };
    dispatch(updateEmulatorConfig(configToSend));
  };

  const handleReset = () => {
    setLocalConfig({
      emulationZoneSize: DEFAULT_ZONE_SIZE,
      messageFrequency: DEFAULT_MESSAGE_FREQUENCY,
      satelliteSpeed: DEFAULT_SATELLITE_SPEED,
      objectSpeed: DEFAULT_OBJECT_SPEED
    });
  };

  return (
    <div className="glass-panel" style={{ borderRadius: 0 }}>
      <div className="section-title">
        CONFIG
      </div>

      {config.error && (
        <div className="error-message">
          {config.error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid-1" style={{ marginBottom: '15px' }}>
          <div>
            <label>Zone Size (km)</label>
            <input
              type="number"
              value={localConfig.emulationZoneSize}
              onChange={(e) => handleChange('emulationZoneSize', e.target.value)}
              min="10"
              max="1000"
              step="10"
              disabled={config.isUpdating}
            />
          </div>

          <div>
            <label>Msg Frequency (msg/s)</label>
            <input
              type="number"
              value={localConfig.messageFrequency}
              onChange={(e) => handleChange('messageFrequency', e.target.value)}
              min="0.1"
              max="10"
              step="0.1"
              disabled={config.isUpdating}
            />
          </div>

          <div>
            <label>Satellite Speed (km/h)</label>
            <input
              type="number"
              value={localConfig.satelliteSpeed}
              onChange={(e) => handleChange('satelliteSpeed', e.target.value)}
              min="10"
              max="500"
              step="10"
              disabled={config.isUpdating}
            />
          </div>

          <div>
            <label>Object Speed (km/h)</label>
            <input
              type="number"
              value={localConfig.objectSpeed}
              onChange={(e) => handleChange('objectSpeed', e.target.value)}
              min="1"
              max="200"
              step="1"
              disabled={config.isUpdating}
            />
          </div>
        </div>

        <div className="grid-1" style={{ gap: '8px' }}>
          <button
            type="submit"
            disabled={config.isUpdating}
          >
            {config.isUpdating ? 'UPDATING...' : 'UPDATE'}
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={config.isUpdating}
          >
            RESET
          </button>
        </div>
      </form>
    </div>
  );
};

export default ConfigPanel;
