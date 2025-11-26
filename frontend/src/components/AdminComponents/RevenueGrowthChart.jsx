import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const RevenueGrowthChart = ({ subscriptions = [] }) => {
  // Generate revenue data for the last 12 months
  const generateRevenueData = () => {
    const months = [];
    const now = new Date();

    // Ensure subscriptions is an array before using filter
    const validSubscriptions = Array.isArray(subscriptions)
      ? subscriptions
      : [];

    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(now.getMonth() - i);

      const month = date.toLocaleString("default", { month: "short" });
      const year = date.getFullYear();
      const key = `${month}`;

      const monthlyRevenue = validSubscriptions
        .filter((sub) => {
          if (!sub || !sub.subscribedAt) return false;
          const subDate = new Date(sub.subscribedAt);
          return (
            subDate.getMonth() === date.getMonth() &&
            subDate.getFullYear() === date.getFullYear()
          );
        })
        .reduce((total, sub) => total + (sub.amount || 0), 0);

      months.push({
        name: key,
        revenue: parseFloat(monthlyRevenue.toFixed(2)),
      });
    }

    return months;
  };

  const data = generateRevenueData();

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-zinc-800 p-3 border border-gray-200 dark:border-zinc-700 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900 dark:text-white mb-1">{label}</p>
          <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
            ${payload[0].value.toFixed(2)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{
            top: 10,
            right: 10,
            left: -20,
            bottom: 0,
          }}
        >
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" className="dark:stroke-zinc-800" />
          <XAxis 
             dataKey="name" 
             axisLine={false} 
             tickLine={false} 
             tick={{ fill: '#9ca3af', fontSize: 12 }} 
             dy={10}
          />
          <YAxis 
             axisLine={false} 
             tickLine={false} 
             tick={{ fill: '#9ca3af', fontSize: 12 }} 
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#10b981"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorRevenue)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RevenueGrowthChart;
