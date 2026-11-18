import { configureStore } from '@reduxjs/toolkit';
import accountsReducer from './accountsSlice.js';

export const store = configureStore({
  reducer: {
    accounts: accountsReducer,
  },
});
