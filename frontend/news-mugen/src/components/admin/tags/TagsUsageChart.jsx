"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Dot,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-border bg-background px-4 py-3 shadow-md">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-sm text-violet-600 dark:text-violet-400 font-semibold">
          {payload[0].value} tag{payload[0].value !== 1 ? "s" : ""} used in articles
        </p>
      </div>
    );
  }
  return null;
};

export default function TagsUsageChart({ data = [] }) {
  const hasData = data.some((item) => item.count > 0);
  const maxValue = Math.max(...data.map((item) => item.count), 1);

  const sortedData = [...data].sort((a, b) => {
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const [aM, aY] = a.month.split(" ");
    const [bM, bY] = b.month.split(" ");
    return aY !== bY ? +aY - +bY : months.indexOf(aM) - months.indexOf(bM);
  });

  return (
    <Card className="border-border shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          📊 Tags Used in Articles — Last 6 Months
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Number of tags used in published articles per month
        </p>
      </CardHeader>
      <CardContent>
        {!hasData ? (
          <div className="flex flex-col items-center justify-center h-[220px] text-muted-foreground">
            <p className="text-sm">No tag usage data available</p>
            <p className="text-xs">Tags will appear here when used in articles</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={sortedData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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
              <Line
                type="monotone"
                dataKey="count"
                stroke="#8b5cf6"
                strokeWidth={2}
                dot={{ fill: "#8b5cf6", r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, fill: "#7c3aed" }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}

        {hasData && (
          <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t">
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>📈 Total tags used: {data.reduce((sum, item) => sum + item.count, 0)}</span>
              <span>📅 {data.length} months</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}