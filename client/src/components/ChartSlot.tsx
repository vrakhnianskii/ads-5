import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings, Plus, X } from "lucide-react";
import type { ChartSlotConfig, Report, ChartType } from "@/store/slices/reportsSlice";
import { 
  LineChartWidget, 
  BarChartWidget, 
  AreaChartWidget, 
  PieChartWidget,
  MixedChartWidget
} from "@/components/ChartWidgets";
import { prepareTimeSeriesData, preparePieChartData } from "@/lib/chartDataUtils";
import { metricCategories } from "@/data/metrics";
import type { DateRange } from "react-day-picker";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";

const CHART_TYPES: ChartType[] = ['line', 'bar', 'area', 'pie', 'mixed'];
const CHART_TYPE_LABELS: Record<ChartType, string> = {
  line: 'Line Chart',
  bar: 'Bar Chart',
  area: 'Area Chart',
  pie: 'Pie Chart',
  mixed: 'Mixed Chart',
};

interface ChartSlotProps {
  slotIndex: number;
  slotConfig: ChartSlotConfig | null;
  report: Report;
  periodA?: DateRange;
  periodB?: DateRange;
  onConfigure: () => void;
  onRemove: () => void;
}

export default function ChartSlot({
  slotIndex,
  slotConfig,
  report,
  periodA,
  periodB,
  onConfigure,
  onRemove,
}: ChartSlotProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;

    setCurrent(api.selectedScrollSnap());

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);

  const metricLabels = metricCategories.reduce((acc, category) => {
    if (category.metrics) {
      category.metrics.forEach(metric => {
        acc[metric.id] = metric.name;
      });
    }
    if (category.subcategories) {
      category.subcategories.forEach(subcategory => {
        subcategory.metrics.forEach(metric => {
          acc[metric.id] = metric.name;
        });
      });
    }
    return acc;
  }, {} as Record<string, string>);

  if (!slotConfig) {
    return (
      <Card 
        className="p-4 border-2 border-dashed border-muted-foreground/20 hover:border-muted-foreground/40 transition-colors flex flex-col items-center justify-center min-h-[300px]"
        data-testid={`chart-slot-empty-${slotIndex}`}
      >
        <Plus className="w-12 h-12 text-muted-foreground/40 mb-2" />
        <p className="text-muted-foreground text-sm mb-4">Drag a chart here</p>
        <Button 
          variant="outline" 
          size="sm"
          onClick={onConfigure}
          data-testid={`button-add-chart-${slotIndex}`}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Chart
        </Button>
      </Card>
    );
  }

  const renderSingleChart = (chartType: ChartType) => {
    const { metrics, showLegend = true, showGrid = true } = slotConfig;

    switch (chartType) {
      case 'line': {
        const lineData = prepareTimeSeriesData(report.selections, report.activeTab, metrics, periodA, periodB);
        return (
          <LineChartWidget
            data={lineData}
            metricKeys={metrics}
            metricLabels={metricLabels}
            showLegend={showLegend}
            showGrid={showGrid}
            showComparison={!!periodB}
          />
        );
      }

      case 'bar': {
        const barData = prepareTimeSeriesData(report.selections, report.activeTab, metrics, periodA, periodB);
        return (
          <BarChartWidget
            data={barData}
            metricKeys={metrics}
            metricLabels={metricLabels}
            showLegend={showLegend}
            showGrid={showGrid}
            showComparison={!!periodB}
          />
        );
      }

      case 'area': {
        const areaData = prepareTimeSeriesData(report.selections, report.activeTab, metrics, periodA, periodB);
        return (
          <AreaChartWidget
            data={areaData}
            metricKeys={metrics}
            metricLabels={metricLabels}
            showLegend={showLegend}
            showGrid={showGrid}
            showComparison={!!periodB}
          />
        );
      }

      case 'pie': {
        const pieData = preparePieChartData(report.selections, report.activeTab, metrics, metricLabels, periodA);
        return (
          <PieChartWidget
            data={pieData}
            showLegend={showLegend}
          />
        );
      }

      case 'mixed': {
        const midPoint = metrics.length === 1 ? 1 : Math.ceil(metrics.length / 2);
        const lineMetrics = metrics.slice(0, midPoint);
        const barMetrics = metrics.slice(midPoint);
        const mixedData = prepareTimeSeriesData(report.selections, report.activeTab, metrics, periodA, periodB);
        return (
          <MixedChartWidget
            data={mixedData}
            lineMetrics={lineMetrics}
            barMetrics={barMetrics}
            metricLabels={metricLabels}
            showLegend={showLegend}
            showGrid={showGrid}
            showComparison={!!periodB}
          />
        );
      }

      default:
        return null;
    }
  };

  const { metrics } = slotConfig;

  if (metrics.length === 0) {
    return (
      <Card 
        className="p-4 min-h-[300px] flex flex-col"
        data-testid={`chart-slot-${slotIndex}`}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-foreground" data-testid={`chart-title-${slotIndex}`}>
            {slotConfig.title || `Chart ${slotIndex + 1}`}
          </h3>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={onConfigure}
              data-testid={`button-configure-chart-${slotIndex}`}
              className="h-8 w-8"
            >
              <Settings className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onRemove}
              data-testid={`button-remove-chart-${slotIndex}`}
              className="h-8 w-8"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center text-muted-foreground">
          No metrics selected. Click settings to configure.
        </div>
      </Card>
    );
  }

  return (
    <Card 
      className="p-4 flex flex-col overflow-hidden"
      data-testid={`chart-slot-${slotIndex}`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground" data-testid={`chart-title-${slotIndex}`}>
          {slotConfig.title || `Chart ${slotIndex + 1}`}
        </h3>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={onConfigure}
            data-testid={`button-configure-chart-${slotIndex}`}
            className="h-8 w-8"
          >
            <Settings className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onRemove}
            data-testid={`button-remove-chart-${slotIndex}`}
            className="h-8 w-8"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <Carousel
        setApi={setApi}
        className="w-full"
        opts={{
          align: "start",
          loop: false,
        }}
      >
        <CarouselContent>
          {CHART_TYPES.map((chartType) => (
            <CarouselItem 
              key={chartType}
              data-testid={`chart-slide-${chartType}-${slotIndex}`}
            >
              <div className="mb-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide text-center">
                  {CHART_TYPE_LABELS[chartType]}
                </p>
              </div>
              <div className="h-[280px]">
                {renderSingleChart(chartType)}
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        <div className="flex justify-center gap-2 mt-4">
          {CHART_TYPES.map((chartType, index) => (
            <button
              key={chartType}
              onClick={() => api?.scrollTo(index)}
              className={`h-2 w-2 rounded-full transition-all ${
                current === index 
                  ? 'bg-primary w-6' 
                  : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
              }`}
              data-testid={`dot-navigation-${chartType}-${slotIndex}`}
              aria-label={`Go to ${CHART_TYPE_LABELS[chartType]}`}
            />
          ))}
        </div>
      </Carousel>
    </Card>
  );
}
