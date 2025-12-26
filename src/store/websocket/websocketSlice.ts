import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { WebSocketState } from '../../types';

const initialState: WebSocketState = {
  status: 'disconnected',
  error: null
};

const websocketSlice = createSlice({
  name: 'websocket',
  initialState,
  reducers: {
    connecting: (state) => {
      state.status = 'connecting';
      state.error = null;
    },
    connected: (state) => {
      state.status = 'connected';
      state.error = null;
    },
    disconnected: (state) => {
      state.status = 'disconnected';
      state.error = null;
    },
    error: (state, action: PayloadAction<string>) => {
      state.status = 'error';
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    }
  }
});

export const { connecting, connected, disconnected, error, clearError } = websocketSlice.actions;
export default websocketSlice.reducer;
