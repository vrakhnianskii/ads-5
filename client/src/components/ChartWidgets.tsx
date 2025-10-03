import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import type { ChartDataPoint, PieChartDataPoint } from "@/lib/chartDataUtils";
import type { ChartConfig } from "@/components/ui/chart";

const CHART_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

interface BaseChartProps {
  data: ChartDataPoint[];
  metricKeys: string[];
  metricLabels: Record<string, string>;
  showLegend?: boolean;
  showGrid?: boolean;
  showComparison?: boolean;
}

interface PieChartProps {
  data: PieChartDataPoint[];
  showLegend?: boolean;
}

export function LineChartWidget({
  data,
  metricKeys,
  metricLabels,
  showLegend = true,
  showGrid = true,
  showComparison = false,
}: BaseChartProps) {
  if (data.length === 0 || metricKeys.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        No data available
      </div>
    );
  }

  const chartConfig: ChartConfig = metricKeys.reduce((acc, key, idx) => {
    acc[key] = {
      label: metricLabels[key] || key,
      color: CHART_COLORS[idx % CHART_COLORS.length],
    };
    if (showComparison) {
      acc[`${key}_prev`] = {
        label: `${metricLabels[key] || key} (Пред.)`,
        color: CHART_COLORS[idx % CHART_COLORS.length],
      };
    }
    return acc;
  }, {} as ChartConfig);

  return (
    <ChartContainer config={chartConfig} className="h-full w-full">
      <LineChart data={data}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" />}
        <XAxis dataKey="date" />
        <YAxis />
        <ChartTooltip content={<ChartTooltipContent />} />
        {showLegend && <Legend />}
        {metricKeys.map((key, idx) => (
          <Line
            key={key}
            type="monotone"
            dataKey={key}
            stroke={CHART_COLORS[idx % CHART_COLORS.length]}
            strokeWidth={2}
            dot={false}
            name={metricLabels[key] || key}
          />
        ))}
        {showComparison && metricKeys.map((key, idx) => (
          <Line
            key={`${key}_prev`}
            type="monotone"
            dataKey={`${key}_prev`}
            stroke={CHART_COLORS[idx % CHART_COLORS.length]}
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
            name={`${metricLabels[key] || key} (Пред.)`}
          />
        ))}
      </LineChart>
    </ChartContainer>
  );
}

export function BarChartWidget({
  data,
  metricKeys,
  metricLabels,
  showLegend = true,
  showGrid = true,
  showComparison = false,
}: BaseChartProps) {
  if (data.length === 0 || metricKeys.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        No data available
      </div>
    );
  }

  const chartConfig: ChartConfig = metricKeys.reduce((acc, key, idx) => {
    acc[key] = {
      label: metricLabels[key] || key,
      color: CHART_COLORS[idx % CHART_COLORS.length],
    };
    if (showComparison) {
      acc[`${key}_prev`] = {
        label: `${metricLabels[key] || key} (Пред.)`,
        color: CHART_COLORS[idx % CHART_COLORS.length],
      };
    }
    return acc;
  }, {} as ChartConfig);

  return (
    <ChartContainer config={chartConfig} className="h-full w-full">
      <BarChart data={data}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" />}
        <XAxis dataKey="date" />
        <YAxis />
        <ChartTooltip content={<ChartTooltipContent />} />
        {showLegend && <Legend />}
        {metricKeys.map((key, idx) => (
          <Bar
            key={key}
            dataKey={key}
            fill={CHART_COLORS[idx % CHART_COLORS.length]}
            name={metricLabels[key] || key}
          />
        ))}
        {showComparison && metricKeys.map((key, idx) => (
          <Bar
            key={`${key}_prev`}
            dataKey={`${key}_prev`}
            fill={CHART_COLORS[idx % CHART_COLORS.length]}
            fillOpacity={0.5}
            name={`${metricLabels[key] || key} (Пред.)`}
          />
        ))}
      </BarChart>
    </ChartContainer>
  );
}

export function AreaChartWidget({
  data,
  metricKeys,
  metricLabels,
  showLegend = true,
  showGrid = true,
  showComparison = false,
}: BaseChartProps) {
  if (data.length === 0 || metricKeys.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        No data available
      </div>
    );
  }

  const chartConfig: ChartConfig = metricKeys.reduce((acc, key, idx) => {
    acc[key] = {
      label: metricLabels[key] || key,
      color: CHART_COLORS[idx % CHART_COLORS.length],
    };
    if (showComparison) {
      acc[`${key}_prev`] = {
        label: `${metricLabels[key] || key} (Пред.)`,
        color: CHART_COLORS[idx % CHART_COLORS.length],
      };
    }
    return acc;
  }, {} as ChartConfig);

  return (
    <ChartContainer config={chartConfig} className="h-full w-full">
      <AreaChart data={data}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" />}
        <XAxis dataKey="date" />
        <YAxis />
        <ChartTooltip content={<ChartTooltipContent />} />
        {showLegend && <Legend />}
        {metricKeys.map((key, idx) => (
          <Area
            key={key}
            type="monotone"
            dataKey={key}
            stackId="1"
            stroke={CHART_COLORS[idx % CHART_COLORS.length]}
            fill={CHART_COLORS[idx % CHART_COLORS.length]}
            fillOpacity={0.6}
            name={metricLabels[key] || key}
          />
        ))}
        {showComparison && metricKeys.map((key, idx) => (
          <Area
            key={`${key}_prev`}
            type="monotone"
            dataKey={`${key}_prev`}
            stackId="2"
            stroke={CHART_COLORS[idx % CHART_COLORS.length]}
            fill={CHART_COLORS[idx % CHART_COLORS.length]}
            fillOpacity={0.3}
            strokeDasharray="5 5"
            name={`${metricLabels[key] || key} (Пред.)`}
          />
        ))}
      </AreaChart>
    </ChartContainer>
  );
}

export function PieChartWidget({ data, showLegend = true }: PieChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        No data available
      </div>
    );
  }

  const chartConfig: ChartConfig = data.reduce((acc, item, idx) => {
    acc[item.name] = {
      label: item.name,
      color: CHART_COLORS[idx % CHART_COLORS.length],
    };
    return acc;
  }, {} as ChartConfig);

  return (
    <ChartContainer config={chartConfig} className="h-full w-full">
      <PieChart>
        <ChartTooltip
          content={({ active, payload }) => {
            if (!active || !payload || payload.length === 0) return null;
            const data = payload[0].payload;
            return (
              <div className="rounded-lg border bg-background p-2 shadow-sm">
                <div className="grid grid-cols-2 gap-2">
                  <span className="text-[0.70rem] uppercase text-muted-foreground">
                    {data.name}
                  </span>
                  <span className="font-mono text-sm font-medium tabular-nums text-foreground">
                    {data.value.toFixed(0)} ({data.percentage.toFixed(1)}%)
                  </span>
                </div>
              </div>
            );
          }}
        />
        {showLegend && <Legend />}
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={80}
          label={({ percentage }) => `${percentage.toFixed(1)}%`}
        >
          {data.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={CHART_COLORS[index % CHART_COLORS.length]}
            />
          ))}
        </Pie>
      </PieChart>
    </ChartContainer>
  );
}

interface MixedChartProps {
  data: ChartDataPoint[];
  lineMetrics: string[];
  barMetrics: string[];
  metricLabels: Record<string, string>;
  showLegend?: boolean;
  showGrid?: boolean;
  showComparison?: boolean;
}

export function MixedChartWidget({
  data,
  lineMetrics,
  barMetrics,
  metricLabels,
  showLegend = true,
  showGrid = true,
  showComparison = false,
}: MixedChartProps) {
  if (data.length === 0 || (lineMetrics.length === 0 && barMetrics.length === 0)) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        No data available
      </div>
    );
  }

  const chartConfig: ChartConfig = {};
  
  barMetrics.forEach((key, idx) => {
    chartConfig[key] = {
      label: metricLabels[key] || key,
      color: CHART_COLORS[idx % CHART_COLORS.length],
    };
    if (showComparison) {
      chartConfig[`${key}_prev`] = {
        label: `${metricLabels[key] || key} (Пред.)`,
        color: CHART_COLORS[idx % CHART_COLORS.length],
      };
    }
  });
  
  lineMetrics.forEach((key, idx) => {
    const colorIdx = (barMetrics.length + idx) % CHART_COLORS.length;
    chartConfig[key] = {
      label: metricLabels[key] || key,
      color: CHART_COLORS[colorIdx],
    };
    if (showComparison) {
      chartConfig[`${key}_prev`] = {
        label: `${metricLabels[key] || key} (Пред.)`,
        color: CHART_COLORS[colorIdx],
      };
    }
  });

  return (
    <ChartContainer config={chartConfig} className="h-full w-full">
      <ComposedChart data={data}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" />}
        <XAxis dataKey="date" />
        <YAxis />
        <ChartTooltip content={<ChartTooltipContent />} />
        {showLegend && <Legend />}
        {barMetrics.map((key, idx) => (
          <Bar
            key={`bar-${key}`}
            dataKey={key}
            fill={CHART_COLORS[idx % CHART_COLORS.length]}
            name={metricLabels[key] || key}
          />
        ))}
        {showComparison && barMetrics.map((key, idx) => (
          <Bar
            key={`bar-${key}_prev`}
            dataKey={`${key}_prev`}
            fill={CHART_COLORS[idx % CHART_COLORS.length]}
            fillOpacity={0.5}
            name={`${metricLabels[key] || key} (Пред.)`}
          />
        ))}
        {lineMetrics.map((key, idx) => (
          <Line
            key={`line-${key}`}
            type="monotone"
            dataKey={key}
            stroke={CHART_COLORS[(barMetrics.length + idx) % CHART_COLORS.length]}
            strokeWidth={2}
            dot={false}
            name={metricLabels[key] || key}
          />
        ))}
        {showComparison && lineMetrics.map((key, idx) => (
          <Line
            key={`line-${key}_prev`}
            type="monotone"
            dataKey={`${key}_prev`}
            stroke={CHART_COLORS[(barMetrics.length + idx) % CHART_COLORS.length]}
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
            name={`${metricLabels[key] || key} (Пред.)`}
          />
        ))}
      </ComposedChart>
    </ChartContainer>
  );
}
