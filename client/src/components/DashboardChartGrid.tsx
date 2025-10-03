import { useState, useEffect } from "react";
import ChartSlot from "@/components/ChartSlot";
import ChartConfigDialog from "@/components/ChartConfigDialog";
import { useAppDispatch } from "@/store/hooks";
import { updateChartSlot, removeChartSlot } from "@/store/slices/reportsSlice";
import type { Report, ChartSlotConfig } from "@/store/slices/reportsSlice";
import type { DateRange } from "react-day-picker";

interface DashboardChartGridProps {
  report: Report;
  projectId: string;
  periodA?: DateRange;
}

export default function DashboardChartGrid({ report, projectId, periodA }: DashboardChartGridProps) {
  const dispatch = useAppDispatch();
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [editingSlotIndex, setEditingSlotIndex] = useState<number | null>(null);

  const slots = Array.from({ length: 3 }, (_, index) => {
    const slotConfig = report.chartSlots?.find(slot => slot.slotIndex === index);
    return { index, config: slotConfig || null };
  });

  const handleConfigure = (slotIndex: number) => {
    setEditingSlotIndex(slotIndex);
    setConfigDialogOpen(true);
  };

  const handleSaveConfig = (config: ChartSlotConfig) => {
    dispatch(updateChartSlot({
      projectId,
      reportId: report.id,
      slotConfig: config,
    }));
    setEditingSlotIndex(null);
  };

  const handleRemove = (slotIndex: number) => {
    dispatch(removeChartSlot({
      projectId,
      reportId: report.id,
      slotIndex,
    }));
  };

  const currentConfig = editingSlotIndex !== null
    ? report.chartSlots?.find(slot => slot.slotIndex === editingSlotIndex) || null
    : null;

  useEffect(() => {
    if (!report.chartSlots || report.chartSlots.length === 0) {
      const defaultConfigs: ChartSlotConfig[] = [
        {
          slotIndex: 0,
          chartType: 'line',
          metrics: ['impressions', 'clicks', 'spend'],
          title: 'Performance Overview',
          showLegend: true,
          showGrid: true,
        },
        {
          slotIndex: 1,
          chartType: 'bar',
          metrics: ['conversions', 'cost_per_conversion'],
          title: 'Conversions & Cost',
          showLegend: true,
          showGrid: true,
        },
      ];

      defaultConfigs.forEach(config => {
        dispatch(updateChartSlot({
          projectId,
          reportId: report.id,
          slotConfig: config,
        }));
      });
    }
  }, [report.id, report.chartSlots, dispatch, projectId]);

  return (
    <>
      <div 
        className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6"
        data-testid="dashboard-chart-grid"
      >
        {slots.map(({ index, config }) => (
          <ChartSlot
            key={index}
            slotIndex={index}
            slotConfig={config}
            report={report}
            periodA={periodA}
            onConfigure={() => handleConfigure(index)}
            onRemove={() => handleRemove(index)}
          />
        ))}
      </div>

      {editingSlotIndex !== null && (
        <ChartConfigDialog
          open={configDialogOpen}
          onOpenChange={setConfigDialogOpen}
          slotIndex={editingSlotIndex}
          currentConfig={currentConfig}
          onSave={handleSaveConfig}
        />
      )}
    </>
  );
}
