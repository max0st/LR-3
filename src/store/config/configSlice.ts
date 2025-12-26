import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { ConfigState, EmulatorConfig } from '../../types';
import { getConfig, updateConfig } from '../../services/api';
import {
  DEFAULT_ZONE_SIZE,
  DEFAULT_MESSAGE_FREQUENCY,
  DEFAULT_SATELLITE_SPEED,
  DEFAULT_OBJECT_SPEED,
} from '../../constants';

const initialState: ConfigState = {
  emulationZoneSize: DEFAULT_ZONE_SIZE,
  messageFrequency: DEFAULT_MESSAGE_FREQUENCY,
  satelliteSpeed: DEFAULT_SATELLITE_SPEED,
  objectSpeed: DEFAULT_OBJECT_SPEED,
  isUpdating: false,
  error: null,
};

// Async thunk to fetch config
export const fetchConfig = createAsyncThunk(
  'config/fetchConfig',
  async () => {
    return await getConfig();
  },
);

// Async thunk to update config
export const updateEmulatorConfig = createAsyncThunk(
  'config/updateConfig',
  async (config: EmulatorConfig) => {
    return await updateConfig(config);
  },
);

const configSlice = createSlice({
  name: 'config',
  initialState,
  reducers: {
    clearConfigError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch config
    builder.addCase(fetchConfig.pending, (state) => {
      state.isUpdating = true;
      state.error = null;
    });
    builder.addCase(fetchConfig.fulfilled, (state, action) => {
      state.isUpdating = false;
      if (action.payload.emulationZoneSize !== undefined) {
        // Handle both object and number formats
        if (typeof action.payload.emulationZoneSize === 'object') {
          state.emulationZoneSize = Math.max(
            action.payload.emulationZoneSize.width,
            action.payload.emulationZoneSize.height,
          );
        } else {
          state.emulationZoneSize = action.payload.emulationZoneSize;
        }
      }
      if (action.payload.messageFrequency !== undefined) {
        state.messageFrequency = action.payload.messageFrequency;
      }
      if (action.payload.satelliteSpeed !== undefined) {
        state.satelliteSpeed = action.payload.satelliteSpeed;
      }
      if (action.payload.objectSpeed !== undefined) {
        state.objectSpeed = action.payload.objectSpeed;
      }
    });
    builder.addCase(fetchConfig.rejected, (state, action) => {
      state.isUpdating = false;
      state.error = action.error.message || 'Failed to fetch config';
    });

    // Update config
    builder.addCase(updateEmulatorConfig.pending, (state) => {
      state.isUpdating = true;
      state.error = null;
    });
    builder.addCase(updateEmulatorConfig.fulfilled, (state, action) => {
      state.isUpdating = false;
      if (action.payload.emulationZoneSize !== undefined) {
        // Handle both object and number formats
        if (typeof action.payload.emulationZoneSize === 'object') {
          state.emulationZoneSize = Math.max(
            action.payload.emulationZoneSize.width,
            action.payload.emulationZoneSize.height,
          );
        } else {
          state.emulationZoneSize = action.payload.emulationZoneSize;
        }
      }
      if (action.payload.messageFrequency !== undefined) {
        state.messageFrequency = action.payload.messageFrequency;
      }
      if (action.payload.satelliteSpeed !== undefined) {
        state.satelliteSpeed = action.payload.satelliteSpeed;
      }
      if (action.payload.objectSpeed !== undefined) {
        state.objectSpeed = action.payload.objectSpeed;
      }
    });
    builder.addCase(updateEmulatorConfig.rejected, (state, action) => {
      state.isUpdating = false;
      state.error = action.error.message || 'Failed to update config';
    });
  },
});

export const { clearConfigError } = configSlice.actions;
export default configSlice.reducer;
