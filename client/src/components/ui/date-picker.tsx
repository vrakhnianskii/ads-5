import { useState } from "react";
import { format, subDays } from "date-fns";
import { ru } from "date-fns/locale";
import { Calendar as CalendarIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DatePickerProps {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  className?: string;
  placeholder?: string;
}

export function DatePicker({
  value,
  onChange,
  className,
  placeholder = "Выберите дату",
}: DatePickerProps) {
  const [open, setOpen] = useState(false);

  const presets = [
    { label: "7 дн.", days: 7 },
    { label: "14 дн.", days: 14 },
    { label: "30 дн.", days: 30 },
    { label: "180 дн.", days: 180 },
    { label: "1 год", days: 365 },
  ];

  const handlePresetClick = (days: number) => {
    const date = subDays(new Date(), days);
    onChange?.(date);
  };

  const formatDate = (date?: Date) => {
    if (!date) return placeholder;
    return format(date, "d MMM yyyy", { locale: ru });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "justify-start text-left font-normal h-10",
            !value && "text-muted-foreground",
            className
          )}
          data-testid="button-date-picker"
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {formatDate(value)}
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
              mode="single"
              selected={value}
              onSelect={onChange}
              initialFocus
              locale={ru}
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
