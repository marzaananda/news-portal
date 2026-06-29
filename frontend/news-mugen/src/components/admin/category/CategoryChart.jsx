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
    total: {
        label: "Articles",
        color: "hsl(var(--chart-1))",
    },
};

export default function CategoryChart({ categories }) {

    const chartData = categories.map((item) => ({
        name: item.name,
        total: item._count.articles,
    }));

    return (
        <Card>

            <CardHeader>
                <CardTitle>
                    Articles per Category
                </CardTitle>
            </CardHeader>

            <CardContent>

                <ChartContainer
                    config={chartConfig}
                    className="min-h-[320px]"
                >

                    <BarChart data={chartData}>

                        <CartesianGrid vertical={false} />

                        <XAxis
                            dataKey="name"
                            tickLine={false}
                            axisLine={false}
                        />

                        <ChartTooltip
                            content={<ChartTooltipContent />}
                        />

                        <Bar
                            dataKey="total"
                            fill="var(--color-total)"
                            radius={8}
                        />

                    </BarChart>

                </ChartContainer>

            </CardContent>

        </Card>
    );
}