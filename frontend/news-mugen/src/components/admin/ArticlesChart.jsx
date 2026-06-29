"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
} from "recharts";

const chartConfig = {
  views: {
    label: "Views",
    color: "hsl(var(--chart-1))",
  },
};

export default function ArticlesChart({ articles }) {
  const chartData = articles.map((article) => ({
    title:
      article.title.length > 15
        ? article.title.substring(0, 15) + "..."
        : article.title,
    views: article.views,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Article Views</CardTitle>
      </CardHeader>

      <CardContent>
        <ChartContainer
          config={chartConfig}
          className="min-h-[300px] w-full"
        >
          <BarChart data={chartData}>
            <CartesianGrid vertical={false} />

            <XAxis
              dataKey="title"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
            />

            <ChartTooltip
              content={<ChartTooltipContent />}
            />

            <Bar
              dataKey="views"
              fill="var(--color-views)"
              radius={8}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}