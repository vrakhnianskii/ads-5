import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from './index';

const EMPTY_ARRAY: never[] = [];

export const selectCurrentProjectId = (state: RootState) => state.projects.currentProjectId;
export const selectProjects = (state: RootState) => state.projects.projects;
export const selectAllReports = (state: RootState) => state.reports.reports;
export const selectCurrentReportId = (state: RootState) => state.reports.currentReportId;
export const selectAllMetricPresets = (state: RootState) => state.metricPresets.presets;

export const selectCurrentProjectReports = createSelector(
  [selectCurrentProjectId, selectAllReports],
  (currentProjectId, allReports) => {
    if (!currentProjectId) return EMPTY_ARRAY;
    return allReports[currentProjectId] || EMPTY_ARRAY;
  }
);

export const selectCurrentProject = createSelector(
  [selectCurrentProjectId, selectProjects],
  (currentProjectId, projects) => {
    if (!currentProjectId) return null;
    return projects.find(p => p.id === currentProjectId) || null;
  }
);

export const selectCurrentReport = createSelector(
  [selectCurrentProjectReports, selectCurrentReportId],
  (reports, currentReportId) => {
    if (!currentReportId) return null;
    return reports.find(r => r.id === currentReportId) || null;
  }
);

export const selectCurrentProjectMetricPresets = createSelector(
  [selectCurrentProjectId, selectAllMetricPresets],
  (currentProjectId, allPresets) => {
    if (!currentProjectId) return EMPTY_ARRAY;
    return allPresets[currentProjectId] || EMPTY_ARRAY;
  }
);
