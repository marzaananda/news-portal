"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
} from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartData = [
  { month: "Jan", articles: 12 },
  { month: "Feb", articles: 18 },
  { month: "Mar", articles: 25 },
  { month: "Apr", articles: 15 },
  { month: "May", articles: 32 },
  { month: "Jun", articles: 28 },
];

const chartConfig = {
  articles: {
    label: "Articles",
  },
};

export function ArticleChart() {
  return (
    <ChartContainer
      config={chartConfig}
      className="h-[300px] w-full"
    >
      <BarChart data={chartData}>
        <CartesianGrid vertical={false} />

        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
        />

        <ChartTooltip
          content={<ChartTooltipContent />}
        />

        <Bar
          dataKey="articles"
          radius={8}
        />
      </BarChart>
    </ChartContainer>
  );
}