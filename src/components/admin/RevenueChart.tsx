"use client";

import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

type RevenueData = {
  date: string;
  revenue: number;
};

export default function RevenueChart({ data }: { data: RevenueData[] }) {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
          <XAxis 
            dataKey="date" 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "var(--color-muted)" }}
            dy={10}
          />
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "var(--color-muted)" }}
            tickFormatter={(value) => `฿${value}`}
          />
          <Tooltip 
            formatter={(value: any) => [`฿${Number(value).toFixed(0)}`, 'Revenue']}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Line 
            type="monotone" 
            dataKey="revenue" 
            stroke="var(--color-terracotta)" 
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 6, fill: "var(--color-terracotta)" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
