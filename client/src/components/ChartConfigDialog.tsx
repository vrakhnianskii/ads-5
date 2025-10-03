import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LineChart, BarChart3, PieChart, AreaChart, TrendingUp } from "lucide-react";
import type { ChartSlotConfig, ChartType } from "@/store/slices/reportsSlice";
import { metricCategories } from "@/data/metrics";

interface ChartConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slotIndex: number;
  currentConfig: ChartSlotConfig | null;
  onSave: (config: ChartSlotConfig) => void;
}

const CHART_TYPES: Array<{ value: ChartType; label: string; icon: any }> = [
  { value: 'line', label: 'Line Chart', icon: LineChart },
  { value: 'bar', label: 'Bar Chart', icon: BarChart3 },
  { value: 'area', label: 'Area Chart', icon: AreaChart },
  { value: 'pie', label: 'Pie Chart', icon: PieChart },
  { value: 'mixed', label: 'Mixed Chart', icon: TrendingUp },
];

export default function ChartConfigDialog({
  open,
  onOpenChange,
  slotIndex,
  currentConfig,
  onSave,
}: ChartConfigDialogProps) {
  const [chartType, setChartType] = useState<ChartType>(currentConfig?.chartType || 'line');
  const [title, setTitle] = useState(currentConfig?.title || `Chart ${slotIndex + 1}`);
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(currentConfig?.metrics || []);
  const [showLegend, setShowLegend] = useState(currentConfig?.showLegend ?? true);
  const [showGrid, setShowGrid] = useState(currentConfig?.showGrid ?? true);

  useEffect(() => {
    if (open) {
      setChartType(currentConfig?.chartType || 'line');
      setTitle(currentConfig?.title || `Chart ${slotIndex + 1}`);
      setSelectedMetrics(currentConfig?.metrics || []);
      setShowLegend(currentConfig?.showLegend ?? true);
      setShowGrid(currentConfig?.showGrid ?? true);
    }
  }, [open, slotIndex, currentConfig]);

  const toggleMetric = (metricId: string) => {
    setSelectedMetrics(prev =>
      prev.includes(metricId)
        ? prev.filter(id => id !== metricId)
        : [...prev, metricId]
    );
  };

  const handleSave = () => {
    const config: ChartSlotConfig = {
      slotIndex,
      chartType,
      metrics: selectedMetrics,
      title,
      showLegend,
      showGrid,
    };
    onSave(config);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh]" data-testid="dialog-chart-config">
        <DialogHeader>
          <DialogTitle>Configure Chart</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="chart-title">Chart Title</Label>
            <Input
              id="chart-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter chart title"
              data-testid="input-chart-title"
            />
          </div>

          <div className="space-y-2">
            <Label>Chart Type</Label>
            <RadioGroup value={chartType} onValueChange={(value) => setChartType(value as ChartType)}>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {CHART_TYPES.map((type) => {
                  const Icon = type.icon;
                  return (
                    <div key={type.value}>
                      <RadioGroupItem
                        value={type.value}
                        id={`chart-type-${type.value}`}
                        className="peer sr-only"
                        data-testid={`radio-chart-type-${type.value}`}
                      />
                      <Label
                        htmlFor={`chart-type-${type.value}`}
                        className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                      >
                        <Icon className="mb-2 h-6 w-6" />
                        <span className="text-sm font-medium">{type.label}</span>
                      </Label>
                    </div>
                  );
                })}
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label>Select Metrics ({selectedMetrics.length} selected)</Label>
            <ScrollArea className="h-[200px] border rounded-md p-4">
              <div className="space-y-4">
                {metricCategories.map((category) => {
                  // Skip categories without metrics
                  const hasMetrics = category.subcategories 
                    ? category.subcategories.some(sub => sub.metrics.length > 0)
                    : category.metrics && category.metrics.length > 0;
                  
                  if (!hasMetrics) return null;
                  
                  return (
                    <div key={category.id}>
                      <h4 className="font-semibold text-sm mb-3 text-foreground">{category.name}</h4>
                      <div className="space-y-3">
                        {category.subcategories ? (
                          category.subcategories.map((subcategory) => {
                            if (subcategory.metrics.length === 0) return null;
                            return (
                              <div key={subcategory.name} className="ml-3">
                                <h5 className="font-medium text-xs mb-2 text-muted-foreground uppercase tracking-wide">{subcategory.name}</h5>
                                <div className="space-y-1.5">
                                  {subcategory.metrics.map((metric) => (
                                    <div key={metric.id} className="flex items-center space-x-2">
                                      <Checkbox
                                        id={`metric-${metric.id}`}
                                        checked={selectedMetrics.includes(metric.id)}
                                        onCheckedChange={() => toggleMetric(metric.id)}
                                        data-testid={`checkbox-metric-${metric.id}`}
                                      />
                                      <Label
                                        htmlFor={`metric-${metric.id}`}
                                        className="text-sm font-normal cursor-pointer"
                                      >
                                        {metric.name}
                                      </Label>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })
                        ) : category.metrics ? (
                          category.metrics.map((metric) => (
                            <div key={metric.id} className="flex items-center space-x-2">
                              <Checkbox
                                id={`metric-${metric.id}`}
                                checked={selectedMetrics.includes(metric.id)}
                                onCheckedChange={() => toggleMetric(metric.id)}
                                data-testid={`checkbox-metric-${metric.id}`}
                              />
                              <Label
                                htmlFor={`metric-${metric.id}`}
                                className="text-sm font-normal cursor-pointer"
                              >
                                {metric.name}
                              </Label>
                            </div>
                          ))
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </div>

          {chartType !== 'pie' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="show-legend">Show Legend</Label>
                <Switch
                  id="show-legend"
                  checked={showLegend}
                  onCheckedChange={setShowLegend}
                  data-testid="switch-show-legend"
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="show-grid">Show Grid</Label>
                <Switch
                  id="show-grid"
                  checked={showGrid}
                  onCheckedChange={setShowGrid}
                  data-testid="switch-show-grid"
                />
              </div>
            </div>
          )}

          {chartType === 'pie' && (
            <div className="flex items-center justify-between">
              <Label htmlFor="show-legend">Show Legend</Label>
              <Switch
                id="show-legend"
                checked={showLegend}
                onCheckedChange={setShowLegend}
                data-testid="switch-show-legend"
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-cancel-chart-config"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={selectedMetrics.length === 0}
            data-testid="button-save-chart-config"
          >
            Save Chart
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
