import { useMemo, memo } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { useAppSelector } from '../../store/hooks';

const SatelliteChart = memo(() => {
  const { satellites, analyticalPosition, numericalPosition } = useAppSelector(state => state.gps);
  const { emulationZoneSize } = useAppSelector(state => state.config);

  // Prepare data for visualization
  const chartData = useMemo(() => {
    const data: any[] = [];

    // Add satellites with full data
    satellites.forEach(sat => {
      data.push({
        x: sat.x,
        y: sat.y,
        type: 'satellite',
        id: sat.id,
        distance: sat.distance,
        sentAt: sat.sentAt,
        receivedAt: sat.receivedAt
      });
    });

    if (analyticalPosition) {
      data.push({
        x: analyticalPosition.x,
        y: analyticalPosition.y,
        type: 'analytical',
        method: analyticalPosition.method,
        timestamp: analyticalPosition.timestamp
      });
    }

    // Add numerical position with full data
    if (numericalPosition) {
      data.push({
        x: numericalPosition.x,
        y: numericalPosition.y,
        type: 'numerical',
        method: numericalPosition.method,
        timestamp: numericalPosition.timestamp
      });
    }

    return data;
  }, [satellites, analyticalPosition, numericalPosition]);

  // Separate data by type
  const satelliteData = chartData.filter(d => d.type === 'satellite');
  const analyticalData = chartData.filter(d => d.type === 'analytical');
  const numericalData = chartData.filter(d => d.type === 'numerical');

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Chart Title */}
      <div className="section-title" style={{ marginBottom: '15px', fontSize: '1.1rem' }}>
        TRACKING GRID
      </div>

      {/* Main Chart - Takes most space */}
      <div style={{ flex: 1, minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart
            margin={{ top: 15, right: 40, bottom: 50, left: 50 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 136, 0, 0.3)" />
            <XAxis
              type="number"
              dataKey="x"
              name="X"
              unit=" km"
              domain={[0, emulationZoneSize]}
              label={{
                value: 'X_COORD (km)',
                position: 'insideBottom',
                offset: -20,
                fill: '#00FF41',
                fontSize: 14,
                fontWeight: 'bold'
              }}
              stroke="#00AA00"
              tick={{ fontSize: 12, fill: '#00FF41' }}
            />
            <YAxis
              type="number"
              dataKey="y"
              name="Y"
              unit=" km"
              domain={[0, emulationZoneSize]}
              label={{
                value: 'Y_COORD (km)',
                angle: -90,
                position: 'insideLeft',
                offset: -15,
                fill: '#00FF41',
                fontSize: 14,
                fontWeight: 'bold'
              }}
              stroke="#00AA00"
              tick={{ fontSize: 12, fill: '#00FF41' }}
            />
            <Legend
              verticalAlign="top"
              height={40}
              wrapperStyle={{ paddingBottom: '20px', fontSize: '14px' }}
            />

            {/* Satellites - Cyan circles */}
            <Scatter
              name="SATELLITES"
              data={satelliteData}
              fill="#00FFFF"
              shape="circle"
              line={false}
              isAnimationActive={false}
            />

            {/* Analytical Position - Bright green triangles */}
            <Scatter
              name="ANALYTICAL"
              data={analyticalData}
              fill="#00FF41"
              shape="triangle"
              line={false}
              isAnimationActive={false}
            />

            {/* Numerical Position - Yellow stars */}
            <Scatter
              name="NUMERICAL"
              data={numericalData}
              fill="#FFFF00"
              shape="star"
              line={false}
              isAnimationActive={false}
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Position Information - Compact */}
      <div className="glass-panel" style={{ marginTop: '15px', padding: '15px' }}>
        <div className="grid-2">
          <div className="info-card">
            <div className="info-card-label">Analytical</div>
            <div className="info-card-value">
              {analyticalPosition ? (
                `${analyticalPosition.x.toFixed(2)}, ${analyticalPosition.y.toFixed(2)} km`
              ) : (
                <span style={{ opacity: 0.5 }}>PENDING...</span>
              )}
            </div>
          </div>
          <div className="info-card">
            <div className="info-card-label">Numerical</div>
            <div className="info-card-value">
              {numericalPosition ? (
                `${numericalPosition.x.toFixed(2)}, ${numericalPosition.y.toFixed(2)} km`
              ) : (
                <span style={{ opacity: 0.5 }}>PENDING...</span>
              )}
            </div>
          </div>
        </div>
        {analyticalPosition && numericalPosition && (
          <div style={{ marginTop: '10px', textAlign: 'center', color: '#00FF41', fontSize: '0.8rem', letterSpacing: '1px' }}>
            <strong>[ΔPOS]</strong>{' '}
            {Math.sqrt(
              Math.pow(analyticalPosition.x - numericalPosition.x, 2) +
              Math.pow(analyticalPosition.y - numericalPosition.y, 2)
            ).toFixed(4)} km
          </div>
        )}
      </div>
    </div>
  );
});

SatelliteChart.displayName = 'SatelliteChart';

export default SatelliteChart;
