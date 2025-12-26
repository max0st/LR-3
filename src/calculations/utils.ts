import type { SatelliteData } from '../types';

export function isValidSatelliteData(satellite: SatelliteData): boolean {
  return (
    typeof satellite.id === 'string' &&
    typeof satellite.x === 'number' &&
    typeof satellite.y === 'number' &&
    typeof satellite.sentAt === 'number' &&
    typeof satellite.receivedAt === 'number' &&
    satellite.receivedAt >= satellite.sentAt &&
    !isNaN(satellite.x) &&
    !isNaN(satellite.y) &&
    satellite.x !== null &&
    satellite.y !== null
  );
}
