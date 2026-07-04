import { configureStore } from '@reduxjs/toolkit';
import logger from 'redux-logger';
import {
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  persistReducer,
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';

import rootReducer from './rootReducer';
import { syncDrives } from './slices/drives';

const persistConfig = {
  key: 'root',
  version: 1,
  storage,
};

const persistedReducer = persistReducer(persistConfig, rootReducer);
const useReduxLogger = import.meta.env.DEV && !import.meta.env.TEST;

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) => {
    const middleware = getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          FLUSH,
          REHYDRATE,
          PAUSE,
          PERSIST,
          PURGE,
          REGISTER,
        ],
      },
    });

    return useReduxLogger ? middleware.concat(logger) : middleware;
  },
  // Use logger only in dev mode
  devTools: import.meta.env.DEV,
});

if (import.meta.hot) {
  import.meta.hot.accept('./rootReducer', () => store.replaceReducer(rootReducer));
}

export const persistor = persistStore(store, null, () => {
  store.dispatch(syncDrives());
});

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    store.dispatch(syncDrives());
  });
}
