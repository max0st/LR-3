import { configureStore } from '@reduxjs/toolkit';
import gpsReducer from './gps/gpsSlice';
import configReducer from './config/configSlice';
import websocketReducer from './websocket/websocketSlice';
import { websocketMiddleware } from './websocket/websocketMiddleware';

export const store = configureStore({
  reducer: {
    gps: gpsReducer,
    config: configReducer,
    websocket: websocketReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: ['websocket/connect', 'websocket/disconnect'],
      },
    }).concat(websocketMiddleware)
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
