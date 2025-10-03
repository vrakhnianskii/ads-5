import { useState, useEffect } from "react";
import { format, subDays } from "date-fns";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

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
  const [tempPeriodA, setTempPeriodA] = useState<DateRange | undefined>(initialPeriodA);
  const [tempPeriodB, setTempPeriodB] = useState<DateRange | undefined>(initialPeriodB);
  const [tempCompareEnabled, setTempCompareEnabled] = useState(initialCompareEnabled);
  const [tempShowColor, setTempShowColor] = useState(initialShowColor);
  const [tempAlignment, setTempAlignment] = useState(initialAlignment);

  // Синхронизация с внешними пропсами при открытии
  useEffect(() => {
    if (open) {
      setTempPeriodA(initialPeriodA);
      setTempPeriodB(initialPeriodB);
      setTempCompareEnabled(initialCompareEnabled);
      setTempShowColor(initialShowColor);
      setTempAlignment(initialAlignment);
    }
  }, [open, initialPeriodA, initialPeriodB, initialCompareEnabled, initialShowColor, initialAlignment]);

  const presets = [
    { label: "7 дн.", days: 7 },
    { label: "14 дн.", days: 14 },
    { label: "30 дн.", days: 30 },
    { label: "180 дн.", days: 180 },
    { label: "1 год", days: 365 },
  ];

  const handlePresetClick = (days: number, target: 'A' | 'B') => {
    const end = new Date();
    const start = subDays(end, days - 1);
    const range = { from: start, to: end };
    
    if (target === 'A') {
      setTempPeriodA(range);
    } else {
      setTempPeriodB(range);
    }
  };

  const handleApply = () => {
    onChange?.({
      periodA: tempPeriodA,
      periodB: tempCompareEnabled ? tempPeriodB : undefined,
      compareEnabled: tempCompareEnabled,
      showColor: tempShowColor,
      alignment: tempAlignment,
    });
    setOpen(false);
  };

  const handleReset = () => {
    setTempPeriodA(undefined);
    setTempPeriodB(undefined);
    setTempCompareEnabled(false);
    setTempShowColor(false);
    setTempAlignment("by-week");
  };

  const formatDateRange = (range?: DateRange) => {
    if (!range?.from) return "";
    
    if (!range.to || range.from.getTime() === range.to.getTime()) {
      return format(range.from, "d MMM yyyy", { locale: ru });
    }
    
    // Если год одинаковый, не дублируем его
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

    // Оба периода с цветными метками
    const colorA = initialShowColor ? "text-blue-600 dark:text-blue-400" : "text-foreground";
    const colorB = initialShowColor ? "text-orange-600 dark:text-orange-400" : "text-muted-foreground";
    
    return (
      <div className="flex items-center gap-2">
        <span className={colorA}>A: {formatDateRange(initialPeriodA)}</span>
        <span className="text-muted-foreground">·</span>
        <span className={colorB}>B: {formatDateRange(initialPeriodB)}</span>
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
      <PopoverContent className="w-auto p-0" align="start" side="bottom">
        <div className="flex flex-col">
          {/* Presets */}
          <div className="flex gap-2 p-3 border-b border-border">
            {presets.map((preset) => (
              <Button
                key={preset.days}
                variant="outline"
                size="sm"
                onClick={() => handlePresetClick(preset.days, 'A')}
                className="text-sm"
                data-testid={`button-preset-${preset.days}`}
              >
                {preset.label}
              </Button>
            ))}
          </div>

          {/* Период A */}
          <div className="p-3 border-b border-border">
            <div className="text-sm font-medium mb-2">Период A</div>
            <Calendar
              mode="range"
              defaultMonth={tempPeriodA?.from}
              selected={tempPeriodA}
              onSelect={setTempPeriodA}
              numberOfMonths={1}
              locale={ru}
            />
          </div>

          {/* Сравнение */}
          <div className="p-3 border-b border-border">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="compare-enabled"
                checked={tempCompareEnabled}
                onCheckedChange={(checked) => setTempCompareEnabled(checked as boolean)}
                data-testid="checkbox-compare"
              />
              <Label
                htmlFor="compare-enabled"
                className="text-sm font-normal cursor-pointer"
              >
                Сравнить с другим периодом
              </Label>
            </div>
          </div>

          {/* Период B (показывается только при включенном сравнении) */}
          {tempCompareEnabled && (
            <div className="p-3 border-b border-border">
              <div className="text-sm font-medium mb-2">Период B</div>
              <div className="flex gap-2 mb-3">
                {presets.map((preset) => (
                  <Button
                    key={`b-${preset.days}`}
                    variant="outline"
                    size="sm"
                    onClick={() => handlePresetClick(preset.days, 'B')}
                    className="text-sm"
                    data-testid={`button-preset-b-${preset.days}`}
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
              <Calendar
                mode="range"
                defaultMonth={tempPeriodB?.from}
                selected={tempPeriodB}
                onSelect={setTempPeriodB}
                numberOfMonths={1}
                locale={ru}
              />
            </div>
          )}

          {/* Опции */}
          <div className="p-3 border-b border-border space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="show-color" className="text-sm font-normal">
                Отразить цветом
              </Label>
              <Switch
                id="show-color"
                checked={tempShowColor}
                onCheckedChange={setTempShowColor}
                data-testid="switch-show-color"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="alignment" className="text-sm font-normal">
                Выравнивание
              </Label>
              <Select value={tempAlignment} onValueChange={setTempAlignment}>
                <SelectTrigger
                  id="alignment"
                  className="w-[180px] h-9"
                  data-testid="select-alignment"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="by-week">По дням недели</SelectItem>
                  <SelectItem value="by-month">По месяцам</SelectItem>
                  <SelectItem value="none">Без выравнивания</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Кнопки */}
          <div className="p-3 flex gap-2">
            <Button
              variant="outline"
              onClick={handleReset}
              className="flex-1"
              data-testid="button-reset"
            >
              Сброс
            </Button>
            <Button
              onClick={handleApply}
              className="flex-1"
              data-testid="button-apply"
            >
              Готово
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
