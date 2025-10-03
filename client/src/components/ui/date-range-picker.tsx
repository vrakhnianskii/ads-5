import { useState, useEffect } from "react";
import { format, subDays, differenceInDays } from "date-fns";
import { ru } from "date-fns/locale";
import { Calendar as CalendarIcon } from "lucide-react";
import { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface DateRangePickerProps {
  periodA?: DateRange;
  periodB?: DateRange;
  compareEnabled?: boolean;
  showColor?: boolean;
  alignment?: string;
  onChange?: (data: {
    periodA?: DateRange;
    periodB?: DateRange;
    compareEnabled: boolean;
    showColor: boolean;
    alignment: string;
  }) => void;
  className?: string;
}

export function DateRangePicker({
  periodA: initialPeriodA,
  periodB: initialPeriodB,
  compareEnabled: initialCompareEnabled = false,
  showColor: initialShowColor = false,
  alignment: initialAlignment = "by-week",
  onChange,
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  
  // Временные стейты внутри попапа
  const [mode, setMode] = useState<"single" | "compare">(initialCompareEnabled ? "compare" : "single");
  const [tempPeriodA, setTempPeriodA] = useState<DateRange | undefined>(initialPeriodA);
  const [tempPeriodB, setTempPeriodB] = useState<DateRange | undefined>(initialPeriodB);
  const [compareMode, setCompareMode] = useState<"previous" | "custom">("previous");
  const [alignmentEnabled, setAlignmentEnabled] = useState(initialAlignment === "by-week");

  // Синхронизация с внешними пропсами при открытии
  useEffect(() => {
    if (open) {
      setMode(initialCompareEnabled ? "compare" : "single");
      setTempPeriodA(initialPeriodA);
      setTempPeriodB(initialPeriodB);
      setAlignmentEnabled(initialAlignment === "by-week");
    }
  }, [open, initialPeriodA, initialPeriodB, initialCompareEnabled, initialAlignment]);

  // Автоматический расчет периода B при включении режима "Предыдущий одинаковой длины"
  useEffect(() => {
    if (mode === "compare" && compareMode === "previous" && tempPeriodA?.from && tempPeriodA?.to) {
      const periodLength = differenceInDays(tempPeriodA.to, tempPeriodA.from) + 1;
      const bEnd = subDays(tempPeriodA.from, 1);
      const bStart = subDays(bEnd, periodLength - 1);
      setTempPeriodB({ from: bStart, to: bEnd });
    }
  }, [mode, compareMode, tempPeriodA]);

  const presets = [
    { label: "7 дн.", days: 7 },
    { label: "14 дн.", days: 14 },
    { label: "30 дн.", days: 30 },
    { label: "180 дн.", days: 180 },
    { label: "1 год", days: 365 },
  ];

  const handlePresetClick = (days: number) => {
    const end = new Date();
    const start = subDays(end, days - 1);
    const range = { from: start, to: end };
    setTempPeriodA(range);
    
    // Если включен режим сравнения с предыдущим периодом, автоматически вычисляем период B
    if (mode === "compare" && compareMode === "previous") {
      const periodLength = days;
      const bEnd = subDays(start, 1);
      const bStart = subDays(bEnd, periodLength - 1);
      setTempPeriodB({ from: bStart, to: bEnd });
    }
  };

  const handlePeriodAChange = (range: DateRange | undefined) => {
    setTempPeriodA(range);
    
    // Если включен режим сравнения с предыдущим периодом, автоматически вычисляем период B
    if (mode === "compare" && compareMode === "previous" && range?.from && range?.to) {
      const periodLength = differenceInDays(range.to, range.from) + 1;
      const bEnd = subDays(range.from, 1);
      const bStart = subDays(bEnd, periodLength - 1);
      setTempPeriodB({ from: bStart, to: bEnd });
    }
  };

  const handleApply = () => {
    const isComparing = mode === "compare";
    onChange?.({
      periodA: tempPeriodA,
      periodB: isComparing ? tempPeriodB : undefined,
      compareEnabled: isComparing,
      showColor: false, // Не используется в новом дизайне
      alignment: alignmentEnabled ? "by-week" : "none",
    });
    setOpen(false);
  };

  const handleCancel = () => {
    setOpen(false);
  };

  const formatDateRange = (range?: DateRange) => {
    if (!range?.from) return "";
    
    if (!range.to || range.from.getTime() === range.to.getTime()) {
      return format(range.from, "d MMM yyyy", { locale: ru });
    }
    
    if (range.from.getFullYear() === range.to.getFullYear()) {
      return `${format(range.from, "d MMM", { locale: ru })} — ${format(range.to, "d MMM yyyy", { locale: ru })}`;
    }
    
    return `${format(range.from, "d MMM yyyy", { locale: ru })} — ${format(range.to, "d MMM yyyy", { locale: ru })}`;
  };

  const getButtonText = () => {
    if (!initialPeriodA?.from) {
      return "Период";
    }

    if (!initialCompareEnabled || !initialPeriodB?.from) {
      return formatDateRange(initialPeriodA);
    }

    return (
      <div className="flex items-center gap-2">
        <span>A: {formatDateRange(initialPeriodA)}</span>
        <span className="text-muted-foreground">·</span>
        <span>B: {formatDateRange(initialPeriodB)}</span>
      </div>
    );
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "justify-start text-left font-normal h-12",
            !initialPeriodA && "text-muted-foreground",
            className
          )}
          data-testid="button-date-range-picker"
        >
          <CalendarIcon className="mr-2 h-4 w-4 flex-shrink-0" />
          {getButtonText()}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-6" align="start" side="bottom">
        <div className="flex flex-col gap-6">
          {/* Заголовок */}
          <h3 className="text-lg font-semibold">Сравнение периодов</h3>

          {/* Режим: один период или сравнение */}
          <RadioGroup value={mode} onValueChange={(v) => setMode(v as "single" | "compare")}>
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="single" id="mode-single" />
                <Label htmlFor="mode-single" className="font-normal cursor-pointer">
                  Один период
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="compare" id="mode-compare" />
                <Label htmlFor="mode-compare" className="font-normal cursor-pointer">
                  Сравнить периоды
                </Label>
              </div>
            </div>
          </RadioGroup>

          {/* Текущий период */}
          <div className="space-y-3">
            <h4 className="font-semibold">Текущий период</h4>
            
            {/* Пресеты */}
            <div className="flex gap-2">
              {presets.map((preset) => (
                <Button
                  key={preset.days}
                  variant="outline"
                  size="sm"
                  onClick={() => handlePresetClick(preset.days)}
                  className="text-sm"
                  data-testid={`button-preset-${preset.days}`}
                >
                  {preset.label}
                </Button>
              ))}
            </div>

            {/* Календари */}
            <div className="border rounded-lg p-4">
              <Calendar
                mode="range"
                defaultMonth={tempPeriodA?.from}
                selected={tempPeriodA}
                onSelect={handlePeriodAChange}
                numberOfMonths={mode === "compare" ? 2 : 1}
                locale={ru}
              />
            </div>
          </div>

          {/* Сравнить с (только если режим сравнения) */}
          {mode === "compare" && (
            <div className="space-y-3">
              <h4 className="font-semibold">Сравнить с</h4>
              <RadioGroup value={compareMode} onValueChange={(v) => setCompareMode(v as "previous" | "custom")}>
                <div className="flex items-center space-x-6">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="previous" id="compare-previous" />
                    <Label htmlFor="compare-previous" className="font-normal cursor-pointer">
                      Предыдущий одинаковой длины
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="custom" id="compare-custom" />
                    <Label htmlFor="compare-custom" className="font-normal cursor-pointer">
                      Произвольный
                    </Label>
                  </div>
                </div>
              </RadioGroup>

              {/* Календарь для произвольного периода B */}
              {compareMode === "custom" && (
                <div className="border rounded-lg p-4">
                  <Calendar
                    mode="range"
                    defaultMonth={tempPeriodB?.from}
                    selected={tempPeriodB}
                    onSelect={setTempPeriodB}
                    numberOfMonths={2}
                    locale={ru}
                  />
                </div>
              )}
            </div>
          )}

          {/* Выравнивание */}
          <div className="flex items-center justify-between">
            <Label htmlFor="alignment-switch" className="font-semibold cursor-pointer">
              Выравнивание
            </Label>
            <div className="flex items-center gap-2">
              <Switch
                id="alignment-switch"
                checked={alignmentEnabled}
                onCheckedChange={setAlignmentEnabled}
                data-testid="switch-alignment"
              />
              <span className="text-sm text-muted-foreground">По дням недели</span>
            </div>
          </div>

          {/* Кнопки */}
          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={handleCancel}
              data-testid="button-cancel"
            >
              Отмена
            </Button>
            <Button
              onClick={handleApply}
              data-testid="button-apply"
            >
              Применить
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
