import { useState } from "react";
import { format, subDays, subYears, startOfWeek, endOfWeek } from "date-fns";
import { ru } from "date-fns/locale";
import { Calendar as CalendarIcon, ChevronRight } from "lucide-react";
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

interface DateRangePickerProps {
  value?: DateRange;
  onChange?: (range: DateRange | undefined) => void;
  className?: string;
  placeholder?: string;
}

export function DateRangePicker({
  value,
  onChange,
  className,
  placeholder = "Выберите период",
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [showColor, setShowColor] = useState(false);
  const [alignment, setAlignment] = useState<string>("by-week");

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
    onChange?.({ from: start, to: end });
  };

  const formatDateRange = (range?: DateRange) => {
    if (!range?.from) return placeholder;
    
    if (!range.to) {
      return format(range.from, "d MMM yyyy", { locale: ru });
    }
    
    if (range.from.getTime() === range.to.getTime()) {
      return format(range.from, "d MMM yyyy", { locale: ru });
    }
    
    return `${format(range.from, "d MMM", { locale: ru })} - ${format(range.to, "d MMM yyyy", { locale: ru })}`;
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "justify-start text-left font-normal h-12",
            !value && "text-muted-foreground",
            className
          )}
          data-testid="button-date-range-picker"
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {formatDateRange(value)}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="flex flex-col">
          {/* Presets */}
          <div className="flex gap-2 p-3 border-b border-border">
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

          {/* Calendar */}
          <div className="p-3">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={value?.from}
              selected={value}
              onSelect={onChange}
              numberOfMonths={1}
              locale={ru}
            />
          </div>

          {/* Options */}
          <div className="border-t border-border p-3 space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="show-color" className="text-sm font-normal">
                Отразить цветом
              </Label>
              <Switch
                id="show-color"
                checked={showColor}
                onCheckedChange={setShowColor}
                data-testid="switch-show-color"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="alignment" className="text-sm font-normal">
                Выравнивание
              </Label>
              <Select value={alignment} onValueChange={setAlignment}>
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
        </div>
      </PopoverContent>
    </Popover>
  );
}
