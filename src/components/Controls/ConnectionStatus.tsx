import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { wsConnect, wsDisconnect } from '../../store/websocket/websocketMiddleware';

const ConnectionStatus = () => {
  const dispatch = useAppDispatch();
  const websocket = useAppSelector(state => state.websocket);
  const gps = useAppSelector(state => state.gps);

  const handleConnect = () => {
    dispatch(wsConnect());
  };

  const handleDisconnect = () => {
    dispatch(wsDisconnect());
  };

  const getStatusClass = () => {
    switch (websocket.status) {
      case 'connected':
        return 'connected';
      case 'connecting':
        return 'connecting';
      default:
        return 'disconnected';
    }
  };

  const getStatusText = () => {
    switch (websocket.status) {
      case 'connected':
        return '[ONLINE]';
      case 'connecting':
        return '[CONNECTING]';
      case 'error':
        return '[ERROR]';
      default:
        return '[OFFLINE]';
    }
  };

  return (
    <div className="glass-panel" style={{ borderBottom: '1px solid #00AA00', borderRadius: 0 }}>
      <div className="section-title">
        SYS_STATUS
      </div>

      {/* Connection Status */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className={`status-dot ${getStatusClass()}`} />
            <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#00FF41', letterSpacing: '1px' }}>
              {getStatusText()}
            </span>
          </div>
        </div>

        {/* Connection Buttons */}
        <div className="grid-1">
          {websocket.status !== 'connected' ? (
            <button
              onClick={handleConnect}
              disabled={websocket.status === 'connecting'}
            >
              CONNECT
            </button>
          ) : (
            <button
              onClick={handleDisconnect}
              className="danger"
            >
              DISCONNECT
            </button>
          )}
        </div>
      </div>

      {websocket.error && (
        <div className="error-message">
          {websocket.error}
        </div>
      )}

      {/* GPS Stats */}
      <div className="grid-1" style={{ gap: '10px', marginTop: '15px' }}>
        <div className="info-card">
          <div className="info-card-label">Satellites Tracked</div>
          <div className="info-card-value" style={{ fontSize: '1.2rem' }}>
            {gps.satellites.length}
          </div>
        </div>

        <div className="info-card">
          <div className="info-card-label">Analytical</div>
          <div className="info-card-value" style={{ fontSize: '0.75rem' }}>
            {gps.analyticalPosition ?
              `${gps.analyticalPosition.x.toFixed(1)}, ${gps.analyticalPosition.y.toFixed(1)}` :
              'N/A'
            }
          </div>
        </div>

        <div className="info-card">
          <div className="info-card-label">Numerical</div>
          <div className="info-card-value" style={{ fontSize: '0.75rem' }}>
            {gps.numericalPosition ?
              `${gps.numericalPosition.x.toFixed(1)}, ${gps.numericalPosition.y.toFixed(1)}` :
              'N/A'
            }
          </div>
        </div>
      </div>

      {gps.error && (
        <div className="error-message" style={{ marginTop: '15px' }}>
          {gps.error}
        </div>
      )}
    </div>
  );
};

export default ConnectionStatus;
