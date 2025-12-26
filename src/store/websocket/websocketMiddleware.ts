import type { Middleware } from '@reduxjs/toolkit';
import { wsService } from '../../services/websocket';
import { connecting, connected, disconnected, error as wsError } from './websocketSlice';
import { addSatelliteData } from '../gps/gpsSlice';
import { calculateAnalytical, calculateNumerical } from '../gps/gpsSlice';
import type { SatelliteData } from '../../types';
import { isValidSatelliteData } from '../../calculations/utils';

export const WS_CONNECT = 'websocket/connect';
export const WS_DISCONNECT = 'websocket/disconnect';

// Action creators
export const wsConnect = () => ({ type: WS_CONNECT });
export const wsDisconnect = () => ({ type: WS_DISCONNECT });

/**
 * WebSocket middleware for Redux
 * Handles WebSocket connection and dispatches actions based on messages
 */
export const websocketMiddleware: Middleware = (store) => {
  // Buffer to collect satellites before calculating positions
  let satelliteBuffer: Map<string, SatelliteData> = new Map();
  let calculationTimer: ReturnType<typeof setTimeout> | null = null;

  // Set up WebSocket event handlers
  wsService.onOpen(() => {
    store.dispatch(connected());
  });

  wsService.onClose(() => {
    store.dispatch(disconnected());
    satelliteBuffer.clear();
    if (calculationTimer) {
      clearTimeout(calculationTimer);
      calculationTimer = null;
    }
  });

  wsService.onError((error) => {
    store.dispatch(wsError('WebSocket connection error'));
    console.error('WebSocket error:', error);
  });

  wsService.onMessage((data: any) => {
    // Set receivedAt timestamp (client-side receive time)
    const satelliteData: SatelliteData = {
      ...data,
      receivedAt: data.receivedAt || Date.now()
    };

    // Validate the received data
    if (!isValidSatelliteData(satelliteData)) {
      // Silently ignore satellites with null coordinates (initializing/out of bounds)
      // Only log if it's an unexpected validation failure
      if (data.x !== null && data.y !== null) {
        console.warn('Invalid satellite data received:', satelliteData);
      }
      return;
    }

    // Add satellite data to Redux store
    store.dispatch(addSatelliteData(satelliteData));

    // Add to buffer for calculation
    satelliteBuffer.set(satelliteData.id, satelliteData);

    // Clear existing timer
    if (calculationTimer) {
      clearTimeout(calculationTimer);
    }

    // Calculate positions when we have at least 3 satellites
    // Wait 100ms for more satellite data to arrive (reduced from 10ms to reduce lag)
    calculationTimer = setTimeout(() => {
      const satellites = Array.from(satelliteBuffer.values());

      if (satellites.length >= 3) {
        // Dispatch both calculation methods
        (store.dispatch as any)(calculateAnalytical(satellites));
        (store.dispatch as any)(calculateNumerical(satellites));
      } else {
        console.log(`Waiting for more satellites. Currently have ${satellites.length}/3`);
      }

      // Don't clear buffer - keep accumulating satellites
      // Only remove satellites older than 5 seconds
      const now = Date.now();
      for (const [id, sat] of satelliteBuffer.entries()) {
        if (now - sat.receivedAt > 5000) {
          satelliteBuffer.delete(id);
        }
      }
    }, 100);
  });

  return (next) => (action: any) => {
    if (action.type === WS_CONNECT) {
      store.dispatch(connecting());
      wsService.connect();
      return;
    }

    if (action.type === WS_DISCONNECT) {
      wsService.disconnect();
      satelliteBuffer.clear();
      if (calculationTimer) {
        clearTimeout(calculationTimer);
        calculationTimer = null;
      }
      return;
    }

    return next(action);
  };
};
