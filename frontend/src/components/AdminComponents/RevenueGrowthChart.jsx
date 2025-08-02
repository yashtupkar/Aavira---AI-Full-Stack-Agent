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
      const key = `${month} ${year}`;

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

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{
            top: 10,
            right: 30,
            left: 0,
            bottom: 0,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip formatter={(value) => [`$${value}`, "Revenue"]} />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#82ca9d"
            fill="#82ca9d"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RevenueGrowthChart;
