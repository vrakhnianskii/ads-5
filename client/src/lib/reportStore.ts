/**
 * Единое централизованное хранилище для всех данных проектов и отчётов
 * Заменяет разрозненные localStorage ключи одним источником истины
 */

export type TabType = 'campaigns' | 'adsets' | 'ads' | 'creatives';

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
}

export interface ProjectState {
  reports: Report[];
  currentReportId: string | null;
}

// Ключ для хранения состояния проекта
function getProjectKey(projectId: string): string {
  return `projectState-${projectId}`;
}

// Получить состояние проекта
export function getProjectState(projectId: string): ProjectState {
  try {
    const data = localStorage.getItem(getProjectKey(projectId));
    if (data) {
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error reading project state:', error);
  }
  
  return {
    reports: [],
    currentReportId: null,
  };
}

// Сохранить состояние проекта
export function saveProjectState(projectId: string, state: ProjectState): void {
  try {
    localStorage.setItem(getProjectKey(projectId), JSON.stringify(state));
  } catch (error) {
    console.error('Error saving project state:', error);
  }
}

// Получить все отчёты проекта
export function getReports(projectId: string): Report[] {
  const state = getProjectState(projectId);
  return state.reports;
}

// Получить отчёт по ID
export function getReport(projectId: string, reportId: string): Report | null {
  const state = getProjectState(projectId);
  return state.reports.find(r => r.id === reportId) || null;
}

// Получить текущий отчёт
export function getCurrentReport(projectId: string): Report | null {
  const state = getProjectState(projectId);
  if (!state.currentReportId) return null;
  return getReport(projectId, state.currentReportId);
}

// Создать новый отчёт
export function createReport(projectId: string, name?: string): Report {
  const state = getProjectState(projectId);
  
  // Генерируем уникальное имя если не передано
  const baseName = name || 'New Report';
  let reportName = baseName;
  let counter = 1;
  
  while (state.reports.some(r => r.name === reportName)) {
    reportName = `${baseName} ${counter}`;
    counter++;
  }
  
  const newReport: Report = {
    id: `report-${Date.now()}`,
    name: reportName,
    projectId,
    selections: {
      accounts: [],
      campaigns: [],
      adsets: [],
      ads: [],
      creatives: [],
    },
    activeTab: 'campaigns',
    selectedMetrics: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    pinned: false,
    tags: [],
  };
  
  state.reports.unshift(newReport);
  state.currentReportId = newReport.id;
  saveProjectState(projectId, state);
  
  return newReport;
}

// Обновить отчёт
export function updateReport(projectId: string, reportId: string, updates: Partial<Report>): Report | null {
  const state = getProjectState(projectId);
  const index = state.reports.findIndex(r => r.id === reportId);
  
  if (index === -1) return null;
  
  state.reports[index] = {
    ...state.reports[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  saveProjectState(projectId, state);
  return state.reports[index];
}

// Удалить отчёт
export function deleteReport(projectId: string, reportId: string): boolean {
  const state = getProjectState(projectId);
  const index = state.reports.findIndex(r => r.id === reportId);
  
  if (index === -1) return false;
  
  state.reports.splice(index, 1);
  
  // Если удаляем текущий отчёт, сбрасываем currentReportId
  if (state.currentReportId === reportId) {
    state.currentReportId = state.reports.length > 0 ? state.reports[0].id : null;
  }
  
  saveProjectState(projectId, state);
  return true;
}

// Установить текущий отчёт
export function setCurrentReport(projectId: string, reportId: string | null): void {
  const state = getProjectState(projectId);
  state.currentReportId = reportId;
  saveProjectState(projectId, state);
}

// Обновить selections отчёта
export function updateSelections(
  projectId: string, 
  reportId: string, 
  selections: Report['selections']
): Report | null {
  return updateReport(projectId, reportId, { selections });
}

// Обновить метрики отчёта
export function updateMetrics(
  projectId: string,
  reportId: string,
  metrics: string[]
): Report | null {
  return updateReport(projectId, reportId, { selectedMetrics: metrics });
}

// Обновить активный таб
export function updateActiveTab(
  projectId: string,
  reportId: string,
  tab: TabType
): Report | null {
  return updateReport(projectId, reportId, { activeTab: tab });
}

// Toggle pin отчёта
export function toggleReportPin(projectId: string, reportId: string): Report | null {
  const report = getReport(projectId, reportId);
  if (!report) return null;
  
  return updateReport(projectId, reportId, { pinned: !report.pinned });
}

// Обновить теги отчёта
export function updateReportTags(projectId: string, reportId: string, tags: string[]): Report | null {
  return updateReport(projectId, reportId, { tags });
}

// Очистить все данные проекта
export function clearProjectData(projectId: string): void {
  localStorage.removeItem(getProjectKey(projectId));
  
  // Очистить старые ключи для миграции
  const oldKeys = [
    `selections-${projectId}`,
    `currentReport-${projectId}`,
    `reports-${projectId}`,
    `fullReports-${projectId}`,
    `activeColumn-${projectId}`,
  ];
  
  oldKeys.forEach(key => localStorage.removeItem(key));
}

// Миграция старых данных в новую структуру
export function migrateOldData(projectId: string): void {
  // Проверяем, есть ли уже новые данные
  const existing = getProjectState(projectId);
  if (existing.reports.length > 0) {
    return; // Уже мигрировано
  }
  
  // Пытаемся загрузить старые данные
  try {
    const oldReportsData = localStorage.getItem(`reports-${projectId}`);
    const oldFullReportsData = localStorage.getItem(`fullReports-${projectId}`);
    const oldCurrentReportData = localStorage.getItem(`currentReport-${projectId}`);
    
    const newState: ProjectState = {
      reports: [],
      currentReportId: null,
    };
    
    // Загружаем полные отчёты
    if (oldFullReportsData) {
      const fullReports = JSON.parse(oldFullReportsData);
      Object.values(fullReports).forEach((oldReport: any) => {
        const report: Report = {
          id: oldReport.id || `report-${Date.now()}-${Math.random()}`,
          name: oldReport.name || 'Unnamed Report',
          projectId,
          selections: oldReport.selections || {
            accounts: [],
            campaigns: [],
            adsets: [],
            ads: [],
            creatives: [],
          },
          activeTab: 'campaigns',
          selectedMetrics: [],
          createdAt: oldReport.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          pinned: false,
          tags: [],
        };
        newState.reports.push(report);
      });
    }
    
    // Загружаем метаданные из старого списка отчётов
    if (oldReportsData) {
      const oldReports = JSON.parse(oldReportsData);
      oldReports.forEach((meta: any) => {
        const existing = newState.reports.find(r => r.id === meta.id);
        if (existing) {
          existing.pinned = meta.pinned || false;
          existing.tags = meta.tags || [];
        }
      });
    }
    
    // Устанавливаем текущий отчёт
    if (oldCurrentReportData) {
      const currentReport = JSON.parse(oldCurrentReportData);
      newState.currentReportId = currentReport.id;
      
      // Если текущего отчёта нет в списке, добавляем его
      if (!newState.reports.find(r => r.id === currentReport.id)) {
        const report: Report = {
          id: currentReport.id,
          name: currentReport.name || 'Current Report',
          projectId,
          selections: currentReport.selections || {
            accounts: [],
            campaigns: [],
            adsets: [],
            ads: [],
            creatives: [],
          },
          activeTab: 'campaigns',
          selectedMetrics: [],
          createdAt: currentReport.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          pinned: false,
          tags: [],
        };
        newState.reports.unshift(report);
      }
    }
    
    // Сохраняем мигрированные данные
    if (newState.reports.length > 0) {
      saveProjectState(projectId, newState);
    }
  } catch (error) {
    console.error('Error migrating old data:', error);
  }
}
