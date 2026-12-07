import { configureStore } from '@reduxjs/toolkit';
import { userReducer, clientsReducer } from './slices';

export const store = configureStore({
  reducer: {
    user: userReducer,
    clients: clientsReducer
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;