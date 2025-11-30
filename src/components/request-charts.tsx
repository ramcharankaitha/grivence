
"use client"

import { Bar, BarChart, CartesianGrid, XAxis, Pie, PieChart, Cell } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import type { ChartConfig } from "@/components/ui/chart"
import { useEffect, useMemo, useState } from "react"
import { getAllRequests } from "@/lib/storage"
import type { UserRequest } from "@/lib/data"

const chartColors = {
  Leave: "hsl(var(--chart-1))",
  Medical: "hsl(var(--chart-2))",
  'on-duty': "hsl(var(--chart-3))",
  Certificate: "hsl(var(--chart-4))",
  Other: "hsl(var(--chart-5))",
  Pending: "hsl(var(--chart-3))",
  Approved: "hsl(var(--chart-2))",
  Rejected: "hsl(var(--chart-5))",
}

const requestsChartConfig = {
  value: {
    label: "Count",
  },
  Leave: {
    label: "Leave",
    color: chartColors.Leave,
  },
  Medical: {
    label: "Medical",
    color: chartColors.Medical,
  },
  "on-duty": {
    label: "On-Duty",
    color: chartColors["on-duty"],
  },
  Certificate: {
    label: "Certificate",
    color: chartColors.Certificate,
  },
   Other: {
    label: "Other",
    color: chartColors.Other,
  },
} satisfies ChartConfig

const statusChartConfig = {
  requests: {
    label: "Requests",
  },
  Approved: {
    label: "Approved",
    color: chartColors.Approved,
  },
  Pending: {
    label: "Pending",
    color: chartColors.Pending,
  },
  Rejected: {
    label: "Rejected",
    color: chartColors.Rejected,
  },
} satisfies ChartConfig

export function RequestCharts() {
  const [requests, setRequests] = useState<UserRequest[]>([]);

  useEffect(() => {
    setRequests(getAllRequests());
  }, []);

  const requestsByTypeData = useMemo(() => {
    const counts = requests.reduce((acc, req) => {
        const type = req.requestType || 'Other';
        acc[type] = (acc[type] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      fill: (chartColors as any)[name] || chartColors.Other,
    }));
  }, [requests]);

  const requestsByStatusData = useMemo(() => {
     const counts = requests.reduce((acc, req) => {
        const status = req.status || 'Pending';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      fill: (chartColors as any)[name] || chartColors.Other,
    }));
  }, [requests]);


  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Requests by Type</CardTitle>
          <CardDescription>A breakdown of all submitted requests by their category.</CardDescription>
        </CardHeader>
        <CardContent>
          {requestsByTypeData.length > 0 ? (
            <ChartContainer config={requestsChartConfig} className="min-h-[200px] w-full">
                <BarChart accessibilityLayer data={requestsByTypeData} margin={{ top: 20 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                    dataKey="name"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    stroke="hsl(var(--muted-foreground))"
                />
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dashed" />}
                />
                <Bar dataKey="value" radius={4}>
                    {requestsByTypeData.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                    ))}
                </Bar>
                </BarChart>
            </ChartContainer>
          ) : (
             <div className="flex h-[260px] w-full items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                No request data available to display chart.
            </div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Requests by Status</CardTitle>
          <CardDescription>The current status of all submitted requests.</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 pb-0">
         {requestsByStatusData.length > 0 ? (
            <ChartContainer
                config={statusChartConfig}
                className="mx-auto aspect-square max-h-[250px]"
            >
                <PieChart>
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                />
                <Pie data={requestsByStatusData} dataKey="value" nameKey="name" innerRadius={60} strokeWidth={5}>
                    {requestsByStatusData.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} className="stroke-background hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"/>
                    ))}
                </Pie>
                <ChartLegend
                    content={<ChartLegendContent nameKey="name" />}
                    className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/3 [&>*]:justify-center"
                />
                </PieChart>
            </ChartContainer>
         ) : (
            <div className="flex h-[250px] w-full items-center justify-center rounded-lg text-sm text-muted-foreground">
                No request data to show status.
            </div>
         )}
        </CardContent>
      </Card>
    </div>
  )
}
