import { configureStore } from '@reduxjs/toolkit';
import projectsReducer from './slices/projectsSlice';
import reportsReducer from './slices/reportsSlice';
import metricPresetsReducer from './slices/metricPresetsSlice';
import { localStorageMiddleware, loadStateFromLocalStorage } from './middleware/localStorageMiddleware';

const preloadedState = loadStateFromLocalStorage();

export const store = configureStore({
  reducer: {
    projects: projectsReducer,
    reports: reportsReducer,
    metricPresets: metricPresetsReducer,
  },
  preloadedState,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(localStorageMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
