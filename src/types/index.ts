export interface SatelliteData {
  id: string;
  x: number;
  y: number;
  sentAt: number;
  receivedAt: number;
  distance?: number;
}

export interface Position {
  x: number;
  y: number;
  method: 'analytical' | 'numerical';
  timestamp: number;
}

export interface EmulatorConfig {
  emulationZoneSize?: {
    width: number;
    height: number;
  } | number;
  messageFrequency?: number;
  satelliteSpeed?: number;
  objectSpeed?: number;
}

export interface GPSState {
  satellites: SatelliteData[];
  analyticalPosition: Position | null;
  numericalPosition: Position | null;
  isCalculating: boolean;
  error: string | null;
}

export interface ConfigState {
  emulationZoneSize: number;
  messageFrequency: number;
  satelliteSpeed: number;
  objectSpeed: number;
  isUpdating: boolean;
  error: string | null;
}

export interface WebSocketState {
  status: 'disconnected' | 'connecting' | 'connected' | 'error';
  error: string | null;
}
