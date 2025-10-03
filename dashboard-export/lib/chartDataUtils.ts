import { mockMetricsDataByDate } from "@/data/mockMetricsData";
import type { Report, TabType } from "@/store/slices/reportsSlice";

export interface ChartDataPoint {
  date: string;
  [key: string]: string | number;
}

export interface PieChartDataPoint {
  name: string;
  value: number;
  percentage: number;
}

/**
 * Агрегирует данные метрик по выбранным элементам
 */
export function aggregateMetricsData(
  selections: Record<string, string[]>,
  activeTab: TabType,
  metricIds: string[]
): Record<string, number> {
  const selectedIds = selections[activeTab] || [];
  if (selectedIds.length === 0) return {};

  const dates = Object.keys(mockMetricsDataByDate);
  const aggregated: Record<string, number> = {};

  // Инициализируем метрики нулями
  metricIds.forEach(metricId => {
    aggregated[metricId] = 0;
  });

  // Агрегируем по всем датам и выбранным элементам
  dates.forEach(date => {
    const dateData = mockMetricsDataByDate[date];
    selectedIds.forEach(itemId => {
      const itemMetrics = dateData[itemId] || {};
      metricIds.forEach(metricId => {
        if (itemMetrics[metricId] !== undefined) {
          aggregated[metricId] = (aggregated[metricId] || 0) + itemMetrics[metricId];
        }
      });
    });
  });

  return aggregated;
}

/**
 * Подготавливает данные для линейного/столбчатого графика (временной ряд)
 */
export function prepareTimeSeriesData(
  selections: Record<string, string[]>,
  activeTab: TabType,
  metricIds: string[]
): ChartDataPoint[] {
  const selectedIds = selections[activeTab] || [];
  if (selectedIds.length === 0 || metricIds.length === 0) return [];

  const dates = Object.keys(mockMetricsDataByDate).sort();
  
  return dates.map(date => {
    const dateData = mockMetricsDataByDate[date];
    const dataPoint: ChartDataPoint = { date };

    // Агрегируем метрики по всем выбранным элементам за эту дату
    metricIds.forEach(metricId => {
      let total = 0;
      selectedIds.forEach(itemId => {
        const itemMetrics = dateData[itemId] || {};
        if (itemMetrics[metricId] !== undefined) {
          total += itemMetrics[metricId];
        }
      });
      dataPoint[metricId] = total;
    });

    return dataPoint;
  });
}

/**
 * Подготавливает данные для круговой диаграммы (распределение по метрикам)
 */
export function preparePieChartData(
  selections: Record<string, string[]>,
  activeTab: TabType,
  metricIds: string[],
  metricLabels: Record<string, string>
): PieChartDataPoint[] {
  const aggregated = aggregateMetricsData(selections, activeTab, metricIds);
  
  const total = Object.values(aggregated).reduce((sum, val) => sum + val, 0);
  if (total === 0) return [];

  return metricIds
    .map(metricId => ({
      name: metricLabels[metricId] || metricId,
      value: aggregated[metricId] || 0,
      percentage: ((aggregated[metricId] || 0) / total) * 100,
    }))
    .filter(item => item.value > 0)
    .sort((a, b) => b.value - a.value);
}

/**
 * Подготавливает данные для смешанного графика
 */
export function prepareMixedChartData(
  selections: Record<string, string[]>,
  activeTab: TabType,
  lineMetrics: string[],
  barMetrics: string[]
): { data: ChartDataPoint[]; lineKeys: string[]; barKeys: string[] } {
  const allMetrics = [...lineMetrics, ...barMetrics];
  const data = prepareTimeSeriesData(selections, activeTab, allMetrics);
  
  return {
    data,
    lineKeys: lineMetrics,
    barKeys: barMetrics,
  };
}

/**
 * Вычисляет изменение метрики (для карточек дэшборда)
 */
export function calculateMetricChange(
  selections: Record<string, string[]>,
  activeTab: TabType,
  metricId: string
): { current: number; previous: number; percentChange: number } {
  const selectedIds = selections[activeTab] || [];
  if (selectedIds.length === 0) {
    return { current: 0, previous: 0, percentChange: 0 };
  }

  const dates = Object.keys(mockMetricsDataByDate).sort();
  if (dates.length < 2) {
    return { current: 0, previous: 0, percentChange: 0 };
  }

  // Делим даты пополам: первая половина - "предыдущий период", вторая - "текущий"
  const midPoint = Math.floor(dates.length / 2);
  const previousDates = dates.slice(0, midPoint);
  const currentDates = dates.slice(midPoint);

  const calculateTotal = (datesToUse: string[]) => {
    let total = 0;
    datesToUse.forEach(date => {
      const dateData = mockMetricsDataByDate[date];
      selectedIds.forEach(itemId => {
        const itemMetrics = dateData[itemId] || {};
        if (itemMetrics[metricId] !== undefined) {
          total += itemMetrics[metricId];
        }
      });
    });
    return total;
  };

  const previous = calculateTotal(previousDates);
  const current = calculateTotal(currentDates);
  
  const percentChange = previous === 0 
    ? (current > 0 ? 100 : 0)
    : ((current - previous) / previous) * 100;

  return { current, previous, percentChange };
}

/**
 * Получить топ-N метрик по значению
 */
export function getTopMetrics(
  selections: Record<string, string[]>,
  activeTab: TabType,
  metricIds: string[],
  topN: number = 6
): Array<{ metricId: string; value: number }> {
  const aggregated = aggregateMetricsData(selections, activeTab, metricIds);
  
  return Object.entries(aggregated)
    .map(([metricId, value]) => ({ metricId, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, topN);
}
