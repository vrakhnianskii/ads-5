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
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";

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
  alignment: initialAlignment = "previous",
  onChange,
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  
  // Дефолтный период - последние 7 дней
  const getDefaultPeriod = () => {
    const end = new Date();
    end.setHours(0, 0, 0, 0);
    const start = subDays(end, 6);
    start.setHours(0, 0, 0, 0);
    return { from: start, to: end };
  };

  const [mode, setMode] = useState<"single" | "compare">(initialCompareEnabled ? "compare" : "single");
  const [tempPeriodA, setTempPeriodA] = useState<DateRange | undefined>(initialPeriodA || getDefaultPeriod());
  const [tempPeriodB, setTempPeriodB] = useState<DateRange | undefined>(initialPeriodB);
  const [alignmentEnabled, setAlignmentEnabled] = useState(initialAlignment === "by-week");
  const [monthA, setMonthA] = useState<Date>(initialPeriodA?.from || getDefaultPeriod().from || new Date());
  const [monthB, setMonthB] = useState<Date>(initialPeriodB?.from || new Date());

  useEffect(() => {
    if (open) {
      setMode(initialCompareEnabled ? "compare" : "single");
      const defaultPeriod = getDefaultPeriod();
      setTempPeriodA(initialPeriodA || defaultPeriod);
      setTempPeriodB(initialPeriodB);
      setAlignmentEnabled(initialAlignment === "by-week");
      setMonthA(initialPeriodA?.from || defaultPeriod.from || new Date());
      setMonthB(initialPeriodB?.from || new Date());
    }
  }, [open, initialPeriodA, initialPeriodB, initialCompareEnabled, initialAlignment]);

  useEffect(() => {
    if (mode === "compare" && tempPeriodA?.from && tempPeriodA?.to) {
      const periodLength = differenceInDays(tempPeriodA.to, tempPeriodA.from) + 1;
      
      if (alignmentEnabled) {
        // Выравнивание по дням недели: вычитаем кратное количество полных недель
        const weeks = Math.ceil(periodLength / 7);
        const daysToSubtract = weeks * 7;
        const bStart = subDays(tempPeriodA.from, daysToSubtract);
        const bEnd = subDays(tempPeriodA.to, daysToSubtract);
        setTempPeriodB({ from: bStart, to: bEnd });
        setMonthB(bStart);
      } else {
        // Просто предыдущий период (день до начала периода A)
        const bEnd = subDays(tempPeriodA.from, 1);
        const bStart = subDays(bEnd, periodLength - 1);
        setTempPeriodB({ from: bStart, to: bEnd });
        setMonthB(bStart);
      }
    }
  }, [mode, alignmentEnabled, tempPeriodA]);

  const presets = [
    { label: "3 дн.", days: 3 },
    { label: "7 дн.", days: 7 },
    { label: "14 дн.", days: 14 },
    { label: "30 дн.", days: 30 },
    { label: "90 дн.", days: 90 },
    { label: "180 дн.", days: 180 },
    { label: "360 дн.", days: 360 },
  ];

  // Определяем активный пресет
  const getActivePreset = () => {
    if (!tempPeriodA?.from || !tempPeriodA?.to) return null;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const periodEnd = new Date(tempPeriodA.to);
    periodEnd.setHours(0, 0, 0, 0);
    
    // Проверяем, заканчивается ли период на сегодня
    if (periodEnd.getTime() !== today.getTime()) return null;
    
    const periodLength = differenceInDays(tempPeriodA.to, tempPeriodA.from) + 1;
    
    // Ищем пресет с таким количеством дней
    const matchingPreset = presets.find(p => p.days === periodLength);
    return matchingPreset?.days || null;
  };

  const activePreset = getActivePreset();

  const handlePresetClick = (days: number) => {
    const end = new Date();
    end.setHours(0, 0, 0, 0);
    const start = subDays(end, days - 1);
    start.setHours(0, 0, 0, 0);
    const range = { from: start, to: end };
    setTempPeriodA(range);
    setMonthA(start);
    
    if (mode === "compare") {
      if (alignmentEnabled) {
        // Выравнивание по дням недели
        const weeks = Math.ceil(days / 7);
        const daysToSubtract = weeks * 7;
        const bStart = subDays(start, daysToSubtract);
        const bEnd = subDays(end, daysToSubtract);
        setTempPeriodB({ from: bStart, to: bEnd });
      } else {
        // Просто предыдущий период
        const bEnd = subDays(start, 1);
        const bStart = subDays(bEnd, days - 1);
        setTempPeriodB({ from: bStart, to: bEnd });
      }
    }
  };

  const handlePeriodAChange = (range: DateRange | undefined) => {
    setTempPeriodA(range);
    if (range?.from) {
      setMonthA(range.from);
    }
    
    if (mode === "compare" && range?.from && range?.to) {
      const periodLength = differenceInDays(range.to, range.from) + 1;
      
      if (alignmentEnabled) {
        // Выравнивание по дням недели
        const weeks = Math.ceil(periodLength / 7);
        const daysToSubtract = weeks * 7;
        const bStart = subDays(range.from, daysToSubtract);
        const bEnd = subDays(range.to, daysToSubtract);
        setTempPeriodB({ from: bStart, to: bEnd });
        setMonthB(bStart);
      } else {
        // Просто предыдущий период
        const bEnd = subDays(range.from, 1);
        const bStart = subDays(bEnd, periodLength - 1);
        setTempPeriodB({ from: bStart, to: bEnd });
        setMonthB(bStart);
      }
    }
  };

  const handleApply = () => {
    const isComparing = mode === "compare";
    onChange?.({
      periodA: tempPeriodA,
      periodB: isComparing ? tempPeriodB : undefined,
      compareEnabled: isComparing,
      showColor: false,
      alignment: alignmentEnabled ? "by-week" : "previous",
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
            "justify-start text-left font-normal h-10",
            !initialPeriodA && "text-muted-foreground",
            className
          )}
          data-testid="button-date-range-picker"
        >
          <CalendarIcon className="mr-2 h-4 w-4 flex-shrink-0" />
          {getButtonText()}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-5 bg-background" align="start" side="bottom">
        <div className="flex flex-col gap-4">
          {/* Режим выбора */}
          <RadioGroup value={mode} onValueChange={(v) => setMode(v as "single" | "compare")} className="flex items-center gap-6">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="single" id="mode-single" />
              <Label htmlFor="mode-single" className="font-normal cursor-pointer text-sm">
                Один период
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="compare" id="mode-compare" />
              <Label htmlFor="mode-compare" className="font-normal cursor-pointer text-sm">
                Сравнить периоды
              </Label>
            </div>
          </RadioGroup>

          {/* Календарь и пресеты */}
          <div className="flex gap-4">
            {/* Календари */}
            {mode === "single" && (
              <Calendar
                mode="range"
                month={monthA}
                onMonthChange={setMonthA}
                selected={tempPeriodA}
                onSelect={handlePeriodAChange}
                numberOfMonths={1}
                locale={ru}
                className="p-0 w-[280px]"
              />
            )}

            {mode === "compare" && (
              <div className="flex gap-4">
                <Calendar
                  mode="range"
                  month={monthA}
                  onMonthChange={setMonthA}
                  selected={tempPeriodA}
                  onSelect={handlePeriodAChange}
                  numberOfMonths={1}
                  locale={ru}
                  className="p-0 w-[280px] period-a"
                />
                {alignmentEnabled && (
                  <Calendar
                    mode="range"
                    month={monthB}
                    onMonthChange={setMonthB}
                    selected={tempPeriodB}
                    onSelect={setTempPeriodB}
                    numberOfMonths={1}
                    locale={ru}
                    className="p-0 w-[280px] period-b"
                  />
                )}
              </div>
            )}

            {/* Пресеты справа вертикально */}
            <div className="flex flex-col gap-2">
              {presets.map((preset) => (
                <Button
                  key={preset.days}
                  variant={activePreset === preset.days ? "default" : "outline"}
                  size="sm"
                  onClick={() => handlePresetClick(preset.days)}
                  className={cn(
                    "text-sm h-8 px-3 min-w-[70px]",
                    activePreset === preset.days && "bg-primary text-primary-foreground"
                  )}
                  data-testid={`button-preset-${preset.days}`}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Выравнивание и кнопки */}
          {mode === "compare" && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Label className="text-sm font-normal">Выравнивание периодов</Label>
                <Switch
                  checked={alignmentEnabled}
                  onCheckedChange={setAlignmentEnabled}
                  data-testid="switch-alignment"
                />
                <span className="text-sm text-muted-foreground">По дням недели</span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  size="sm"
                  className="h-9"
                  data-testid="button-cancel"
                >
                  Отмена
                </Button>
                <Button
                  onClick={handleApply}
                  size="sm"
                  className="h-9"
                  data-testid="button-apply"
                >
                  Применить
                </Button>
              </div>
            </div>
          )}

          {/* Кнопки для single mode */}
          {mode === "single" && (
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={handleCancel}
                size="sm"
                className="h-9"
                data-testid="button-cancel"
              >
                Отмена
              </Button>
              <Button
                onClick={handleApply}
                size="sm"
                className="h-9"
                data-testid="button-apply"
              >
                Применить
              </Button>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
