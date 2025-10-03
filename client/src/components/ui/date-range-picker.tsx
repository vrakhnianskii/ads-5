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
  
  const [mode, setMode] = useState<"single" | "compare">(initialCompareEnabled ? "compare" : "single");
  const [tempPeriodA, setTempPeriodA] = useState<DateRange | undefined>(initialPeriodA);
  const [tempPeriodB, setTempPeriodB] = useState<DateRange | undefined>(initialPeriodB);
  const [alignmentMode, setAlignmentMode] = useState<"previous" | "by-week">(
    initialAlignment === "by-week" ? "by-week" : "previous"
  );

  useEffect(() => {
    if (open) {
      setMode(initialCompareEnabled ? "compare" : "single");
      setTempPeriodA(initialPeriodA);
      setTempPeriodB(initialPeriodB);
      setAlignmentMode(initialAlignment === "by-week" ? "by-week" : "previous");
    }
  }, [open, initialPeriodA, initialPeriodB, initialCompareEnabled, initialAlignment]);

  useEffect(() => {
    if (mode === "compare" && alignmentMode === "previous" && tempPeriodA?.from && tempPeriodA?.to) {
      const periodLength = differenceInDays(tempPeriodA.to, tempPeriodA.from) + 1;
      const bEnd = subDays(tempPeriodA.from, 1);
      const bStart = subDays(bEnd, periodLength - 1);
      setTempPeriodB({ from: bStart, to: bEnd });
    }
  }, [mode, alignmentMode, tempPeriodA]);

  const presets = [
    { label: "7 дн.", days: 7 },
    { label: "14 дн.", days: 14 },
    { label: "30дн.", days: 30 },
    { label: "90 дн.", days: 90 },
    { label: "180 дн.", days: 180 },
  ];

  const handlePresetClick = (days: number) => {
    const end = new Date();
    const start = subDays(end, days - 1);
    const range = { from: start, to: end };
    setTempPeriodA(range);
    
    if (mode === "compare" && alignmentMode === "previous") {
      const periodLength = days;
      const bEnd = subDays(start, 1);
      const bStart = subDays(bEnd, periodLength - 1);
      setTempPeriodB({ from: bStart, to: bEnd });
    }
  };

  const handlePeriodAChange = (range: DateRange | undefined) => {
    setTempPeriodA(range);
    
    if (mode === "compare" && alignmentMode === "previous" && range?.from && range?.to) {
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
      showColor: false,
      alignment: alignmentMode,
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
                defaultMonth={tempPeriodA?.from || new Date()}
                selected={tempPeriodA}
                onSelect={handlePeriodAChange}
                numberOfMonths={1}
                locale={ru}
                className="p-0"
              />
            )}

            {mode === "compare" && (
              <div className="flex gap-4">
                <Calendar
                  mode="range"
                  defaultMonth={tempPeriodA?.from || new Date()}
                  selected={tempPeriodA}
                  onSelect={handlePeriodAChange}
                  numberOfMonths={1}
                  locale={ru}
                  className="p-0"
                />
                {alignmentMode === "by-week" && (
                  <Calendar
                    mode="range"
                    defaultMonth={tempPeriodB?.from || new Date()}
                    selected={tempPeriodB}
                    onSelect={setTempPeriodB}
                    numberOfMonths={1}
                    locale={ru}
                    className="p-0"
                  />
                )}
              </div>
            )}

            {/* Пресеты справа вертикально */}
            <div className="flex flex-col gap-2">
              {presets.map((preset) => (
                <Button
                  key={preset.days}
                  variant="outline"
                  size="sm"
                  onClick={() => handlePresetClick(preset.days)}
                  className="text-xs h-8 px-3 min-w-[60px]"
                  data-testid={`button-preset-${preset.days}`}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Выравнивание */}
          {mode === "compare" && (
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Выравнивание</Label>
              <RadioGroup value={alignmentMode} onValueChange={(v) => setAlignmentMode(v as "previous" | "by-week")}>
                <div className="flex items-center gap-4">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="previous" id="align-previous" />
                    <Label htmlFor="align-previous" className="font-normal cursor-pointer text-sm">
                      Предыдущий одинаковой длины
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="by-week" id="align-week" />
                    <Label htmlFor="align-week" className="font-normal cursor-pointer text-sm">
                      По дням недели
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            </div>
          )}

          {/* Кнопки */}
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
        </div>
      </PopoverContent>
    </Popover>
  );
}
