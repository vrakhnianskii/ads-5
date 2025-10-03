import { useState } from "react";
import ChartSlot from "@/components/ChartSlot";
import ChartConfigDialog from "@/components/ChartConfigDialog";
import { useAppDispatch } from "@/store/hooks";
import { updateChartSlot, removeChartSlot } from "@/store/slices/reportsSlice";
import type { Report, ChartSlotConfig } from "@/store/slices/reportsSlice";

interface DashboardChartGridProps {
  report: Report;
  projectId: string;
}

export default function DashboardChartGrid({ report, projectId }: DashboardChartGridProps) {
  const dispatch = useAppDispatch();
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [editingSlotIndex, setEditingSlotIndex] = useState<number | null>(null);

  // Создаём массив из 6 слотов
  const slots = Array.from({ length: 6 }, (_, index) => {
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

  return (
    <>
      <div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6"
        data-testid="dashboard-chart-grid"
      >
        {slots.map(({ index, config }) => (
          <ChartSlot
            key={index}
            slotIndex={index}
            slotConfig={config}
            report={report}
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
