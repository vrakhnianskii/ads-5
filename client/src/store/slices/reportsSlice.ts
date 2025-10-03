import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type TabType = 'campaigns' | 'adsets' | 'ads' | 'creatives';
export type ChartType = 'line' | 'bar' | 'area' | 'pie' | 'mixed';

export interface ChartSlotConfig {
  slotIndex: number;
  chartType: ChartType;
  metrics: string[];
  title: string;
  showLegend: boolean;
  showGrid: boolean;
}

export interface Report {
  id: string;
  name: string;
  projectId: string;
  selections: {
    accounts: string[];
    campaigns: string[];
    adsets: string[];
    ads: string[];
    creatives: string[];
  };
  activeTab: TabType;
  selectedMetrics: string[];
  createdAt: string;
  updatedAt: string;
  pinned: boolean;
  tags: string[];
  chartSlots?: ChartSlotConfig[];
}

interface ReportsState {
  reports: Record<string, Report[]>; // projectId -> reports[]
  currentReportId: string | null;
}

const initialState: ReportsState = {
  reports: {},
  currentReportId: null,
};

const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    setReports: (state, action: PayloadAction<{ projectId: string; reports: Report[] }>) => {
      state.reports[action.payload.projectId] = action.payload.reports;
    },
    addReport: (state, action: PayloadAction<Report>) => {
      const projectId = action.payload.projectId;
      if (!state.reports[projectId]) {
        state.reports[projectId] = [];
      }
      state.reports[projectId].unshift(action.payload);
      state.currentReportId = action.payload.id;
    },
    updateReport: (state, action: PayloadAction<{ projectId: string; reportId: string; updates: Partial<Report> }>) => {
      const reports = state.reports[action.payload.projectId];
      if (reports) {
        const index = reports.findIndex(r => r.id === action.payload.reportId);
        if (index !== -1) {
          reports[index] = {
            ...reports[index],
            ...action.payload.updates,
            updatedAt: new Date().toISOString(),
          };
        }
      }
    },
    deleteReport: (state, action: PayloadAction<{ projectId: string; reportId: string }>) => {
      const reports = state.reports[action.payload.projectId];
      if (reports) {
        state.reports[action.payload.projectId] = reports.filter(r => r.id !== action.payload.reportId);
        if (state.currentReportId === action.payload.reportId) {
          const remaining = state.reports[action.payload.projectId];
          state.currentReportId = remaining.length > 0 ? remaining[0].id : null;
        }
      }
    },
    setCurrentReport: (state, action: PayloadAction<string | null>) => {
      state.currentReportId = action.payload;
    },
    updateSelections: (state, action: PayloadAction<{ projectId: string; reportId: string; selections: Report['selections'] }>) => {
      const reports = state.reports[action.payload.projectId];
      if (reports) {
        const index = reports.findIndex(r => r.id === action.payload.reportId);
        if (index !== -1) {
          reports[index].selections = action.payload.selections;
          reports[index].updatedAt = new Date().toISOString();
        }
      }
    },
    clearProjectReports: (state, action: PayloadAction<string>) => {
      delete state.reports[action.payload];
      state.currentReportId = null;
    },
    updateChartSlot: (state, action: PayloadAction<{
      projectId: string;
      reportId: string;
      slotConfig: ChartSlotConfig;
    }>) => {
      const { projectId, reportId, slotConfig } = action.payload;
      const report = state.reports[projectId]?.find(r => r.id === reportId);
      if (report) {
        if (!report.chartSlots) {
          report.chartSlots = [];
        }
        const existingIndex = report.chartSlots.findIndex(
          slot => slot.slotIndex === slotConfig.slotIndex
        );
        if (existingIndex >= 0) {
          report.chartSlots[existingIndex] = slotConfig;
        } else {
          report.chartSlots.push(slotConfig);
        }
        report.updatedAt = new Date().toISOString();
      }
    },
    removeChartSlot: (state, action: PayloadAction<{
      projectId: string;
      reportId: string;
      slotIndex: number;
    }>) => {
      const { projectId, reportId, slotIndex } = action.payload;
      const report = state.reports[projectId]?.find(r => r.id === reportId);
      if (report && report.chartSlots) {
        report.chartSlots = report.chartSlots.filter(
          slot => slot.slotIndex !== slotIndex
        );
        report.updatedAt = new Date().toISOString();
      }
    },
  },
});

export const {
  setReports,
  addReport,
  updateReport,
  deleteReport,
  setCurrentReport,
  updateSelections,
  clearProjectReports,
  updateChartSlot,
  removeChartSlot,
} = reportsSlice.actions;

export default reportsSlice.reducer;
