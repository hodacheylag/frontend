import { configureStore } from '@reduxjs/toolkit';
import { 
  userReducer, 
  clientsReducer, 
  interactionsReducer, 
  filesReducer, 
  administrationReducer 
} from './slices';

export const store = configureStore({
  reducer: {
    user: userReducer,
    clients: clientsReducer,
    interactions: interactionsReducer,
    files: filesReducer,
    administration: administrationReducer
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;