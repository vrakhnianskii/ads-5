# Dashboard Components Installation Guide

## 📦 Новые файлы

Скопируйте эти файлы в ваш проект:

### Компоненты (`client/src/components/`)
- `DashboardMetricCards.tsx` - Карточки с ключевыми метриками
- `DashboardChartGrid.tsx` - Сетка из 6 настраиваемых слотов
- `ChartSlot.tsx` - Отдельный слот для графика
- `ChartConfigDialog.tsx` - Диалог настройки графика
- `ChartWidgets.tsx` - Виджеты графиков (Line, Bar, Area, Pie, Mixed)

### Утилиты (`client/src/lib/`)
- `chartDataUtils.ts` - Утилиты подготовки данных для графиков

---

## 🔧 Изменения в существующих файлах

### 1. `client/src/store/slices/reportsSlice.ts`

**Добавить типы:**
```typescript
export type ChartType = 'line' | 'bar' | 'area' | 'pie' | 'mixed';

export interface ChartSlotConfig {
  slotIndex: number;
  chartType: ChartType;
  metrics: string[];
  title: string;
  showLegend: boolean;
  showGrid: boolean;
}
```

**Добавить в интерфейс Report:**
```typescript
export interface Report {
  // ... существующие поля
  chartSlots?: ChartSlotConfig[];
}
```

**Добавить в reducers:**
```typescript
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
```

**Не забудьте экспортировать actions:**
```typescript
export const { updateChartSlot, removeChartSlot } = reportsSlice.actions;
```

---

### 2. `client/src/pages/SelectionPage.tsx`

**При создании нового репорта добавить:**
```typescript
const newReport: Report = {
  // ... существующие поля
  chartSlots: [], // <-- добавить это
};
```

---

### 3. `client/src/pages/AnalyticsPage.tsx`

**Добавить импорты:**
```typescript
import DashboardMetricCards from "@/components/DashboardMetricCards";
import DashboardChartGrid from "@/components/DashboardChartGrid";
```

**Добавить дэшборд после header, перед таблицей:**
```typescript
<div className="flex-1 overflow-y-auto">
  <div className="w-full">
    {/* Dashboard Metrics & Charts */}
    <div className="p-6">
      <DashboardMetricCards report={currentReport} />
      <DashboardChartGrid report={currentReport} projectId={currentProjectId} />
    </div>

    {/* Остальной контент (таблицы и т.д.) */}
    <div className="flex border-b border-border w-full">
      {/* ... */}
    </div>
  </div>
</div>
```

---

## ✅ Готово!

После внесения всех изменений:
1. Перезапустите dev сервер
2. Создайте новый проект и репорт
3. На странице Analytics увидите дэшборд с 6 слотами для графиков
4. Нажмите на любой слот чтобы настроить график

Конфигурации графиков автоматически сохраняются в Redux/localStorage.
