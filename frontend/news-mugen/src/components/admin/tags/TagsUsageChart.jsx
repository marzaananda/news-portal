// frontend/news-mugen/src/components/admin/tags/TagsUsageChart.jsx
"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// ✅ Warna gradasi untuk Area Chart
const gradientColors = ["#8b5cf6", "#a78bfa", "#c4b5fd"];

// ✅ Custom Tooltip
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-border bg-background px-4 py-3 shadow-md">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-sm text-violet-600 dark:text-violet-400 font-semibold">
          {payload[0].value} tag{payload[0].value !== 1 ? 's' : ''} created
        </p>
      </div>
    );
  }
  return null;
};

// ✅ Custom Dot
const CustomDot = (props) => {
  const { cx, cy, value } = props;
  if (value === 0) return null;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={5}
      fill="#8b5cf6"
      stroke="white"
      strokeWidth={2}
    />
  );
};

export default function TagsUsageChart({ data = [] }) {
  // Cek apakah semua data 0
  const hasData = data.some(item => item.count > 0);
  const maxValue = Math.max(...data.map(item => item.count), 1);

  return (
    <Card className="border-border shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          📊 Tag Usage — Last 10 Months
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Total tags created per month
        </p>
      </CardHeader>
      <CardContent>
        {!hasData ? (
          // ✅ Empty state
          <div className="flex flex-col items-center justify-center h-[220px] text-muted-foreground">
            <p className="text-sm">No tag data available</p>
            <p className="text-xs">Tags will appear here when created</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart
              data={data}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              
              <CartesianGrid
                strokeDasharray="4 4"
                stroke="hsl(var(--border))"
                vertical={false}
              />
              
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                axisLine={false}
                tickLine={false}
                interval={0}
              />
              
              <YAxis
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                axisLine={false}
                tickLine={false}
                domain={[0, Math.ceil(maxValue * 1.2)]}
                allowDecimals={false}
              />
              
              <Tooltip content={<CustomTooltip />} />
              
              <Area
                type="monotone"
                dataKey="count"
                stroke="#8b5cf6"
                strokeWidth={2.5}
                fill="url(#colorCount)"
                dot={<CustomDot />}
                activeDot={{ r: 6, fill: "#8b5cf6", strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
        
        {/* Legend / Summary */}
        {hasData && (
          <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t">
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span> Total tags: {data.reduce((sum, item) => sum + item.count, 0)}</span>
              <span> {data.length} months</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-0.5 bg-violet-500 rounded" />
              <span className="text-xs text-muted-foreground">Tag creation trend</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}