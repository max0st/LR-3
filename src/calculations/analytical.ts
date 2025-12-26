import type { SatelliteData, Position } from '../types';
import { SPEED_OF_LIGHT } from '../constants';

export function calculateDistance(satellite: SatelliteData): number {
  const timeDiff = (satellite.receivedAt - satellite.sentAt) / 1000; // Convert ms to seconds
  return (SPEED_OF_LIGHT * timeDiff) / 2;
}

export function calculateAnalyticalPosition(satellites: SatelliteData[]): Position | null {
  if (satellites.length < 3) {
    return null;
  }

  const satsWithDistances = satellites.map(sat => ({
    ...sat,
    distance: calculateDistance(sat),
  }));

  const [sat1, sat2, sat3] = satsWithDistances.slice(0, 3);

  const x1 = sat1.x, y1 = sat1.y, r1 = sat1.distance!;
  const x2 = sat2.x, y2 = sat2.y, r2 = sat2.distance!;
  const x3 = sat3.x, y3 = sat3.y, r3 = sat3.distance!;

  const A = 2 * (x2 - x1);
  const B = 2 * (y2 - y1);
  const C = r1 ** 2 - r2 ** 2 - x1 ** 2 - y1 ** 2 + x2 ** 2 + y2 ** 2;

  const D = 2 * (x3 - x2);
  const E = 2 * (y3 - y2);
  const F = r2 ** 2 - r3 ** 2 - x2 ** 2 - y2 ** 2 + x3 ** 2 + y3 ** 2;

  const denominator1 = (E * A - B * D);
  const denominator2 = (B * D - A * E);

  if (denominator1 === 0 || denominator2 === 0) {
    console.warn("Calculation failed: division by zero (satellites are collinear).");
    return null;
  }

  const x = (C * E - F * B) / denominator1;
  const y = (C * D - A * F) / denominator2;

  if (isNaN(x) || isNaN(y)) {
    console.warn("Calculation failed: coordinates are not numerical values.");
    return null;
  }

  return {
    x,
    y,
    method: 'analytical',
    timestamp: Date.now(),
  };
}
