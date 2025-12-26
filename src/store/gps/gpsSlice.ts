import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { GPSState, SatelliteData } from '../../types';
import { calculateAnalyticalPosition } from '../../calculations/analytical';
import { calculateNumericalPosition } from '../../services/pyodide';

const initialState: GPSState = {
  satellites: [],
  analyticalPosition: null,
  numericalPosition: null,
  isCalculating: false,
  error: null
};

export const calculateAnalytical = createAsyncThunk(
  'gps/calculateAnalytical',
  async (satellites: SatelliteData[]) => {
    return calculateAnalyticalPosition(satellites);
  }
);

export const calculateNumerical = createAsyncThunk(
  'gps/calculateNumerical',
  async (satellites: SatelliteData[]) => {
    return await calculateNumericalPosition(satellites);
  }
);

const gpsSlice = createSlice({
  name: 'gps',
  initialState,
  reducers: {
    addSatelliteData: (state, action: PayloadAction<SatelliteData>) => {
      const existingIndex = state.satellites.findIndex(s => s.id === action.payload.id);

      if (existingIndex !== -1) {
        state.satellites[existingIndex] = action.payload;
      } else {
        state.satellites.push(action.payload);
      }

      if (state.satellites.length > 10) {
        state.satellites.shift();
      }
    },
    clearError: (state) => {
      state.error = null;
    },
    resetPositions: (state) => {
      state.analyticalPosition = null;
      state.numericalPosition = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(calculateAnalytical.pending, (state) => {
      state.isCalculating = true;
      state.error = null;
    });
    builder.addCase(calculateAnalytical.fulfilled, (state, action) => {
      state.isCalculating = false;
      state.analyticalPosition = action.payload;
    });
    builder.addCase(calculateAnalytical.rejected, (state, action) => {
      state.isCalculating = false;
      state.error = action.error.message || 'Analytical calculation failed';
    });

    builder.addCase(calculateNumerical.pending, (state) => {
      state.isCalculating = true;
      state.error = null;
    });
    builder.addCase(calculateNumerical.fulfilled, (state, action) => {
      state.isCalculating = false;
      state.numericalPosition = action.payload;
    });
    builder.addCase(calculateNumerical.rejected, (state, action) => {
      state.isCalculating = false;
      state.error = action.error.message || 'Numerical calculation failed';
    });
  }
});

export const { addSatelliteData, clearError, resetPositions } = gpsSlice.actions;
export default gpsSlice.reducer;
