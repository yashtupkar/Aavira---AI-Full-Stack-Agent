import React, { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { getModelInfo, MODEL_CONFIG } from "../../utils/modelConfig";
import { Loader2, TrendingUp, BarChart3 } from "lucide-react";

export default function ModelUsageGraph({ stats, loading, compact = false }) {
  const [period, setPeriod] = useState("month"); // today, week, month, lifetime
  const [metric, setMetric] = useState("tokens"); // tokens, requests, cost
  const [viewMode, setViewMode] = useState("models"); // models, providers

  const data = useMemo(() => {
    if (!stats || !stats.modelUsage) return [];
    
    const usageData = stats.modelUsage[period] || [];
    
    // First process the raw model data
    const modelData = usageData.map((item) => {
      const modelInfo = getModelInfo(item._id);
      const config = MODEL_CONFIG[modelInfo.id];
      
      let fillColor = config?.iconColor || "#6366f1";
      if (fillColor === "#000000") {
        fillColor = "#FFFFFF";
      }

      return {
        ...item,
        name: modelInfo.name || item._id,
        fill: fillColor,
        logo: modelInfo.logo,
        IconComponent: config?.icon,
        rawId: modelInfo.id,
        provider: modelInfo.provider || "Unknown"
      };
    });

    if (viewMode === "providers") {
        // Aggregate by provider
        const providerMap = {};
        
        modelData.forEach(item => {
            const provider = item.provider;
            if (!providerMap[provider]) {
                providerMap[provider] = {
                    name: provider,
                    provider: provider,
                    totalTokens: 0,
                    totalCost: 0,
                    requests: 0,
                    // Use the first model's icon/color as representative, or find a provider generic config
                    fill: item.fill, 
                    logo: item.logo, // You might want a provider specific logo map if available
                    IconComponent: item.IconComponent 
                };
            }
            providerMap[provider].totalTokens += item.totalTokens;
            providerMap[provider].totalCost += item.totalCost;
            providerMap[provider].requests += item.requests;
        });
        
        return Object.values(providerMap).sort((a, b) => {
            if (metric === "requests") return b.requests - a.requests;
            if (metric === "cost") return b.totalCost - a.totalCost;
            return b.totalTokens - a.totalTokens;
        });
    }

    // Default Model View
    return modelData.sort((a, b) => {
      if (metric === "requests") return b.requests - a.requests;
      if (metric === "cost") return b.totalCost - a.totalCost;
      return b.totalTokens - a.totalTokens;
    });
  }, [stats, period, metric, viewMode]);

  const totalValue = useMemo(() => {
    return data.reduce((acc, curr) => {
        if (metric === "requests") return acc + (curr.requests || 0);
        if (metric === "cost") return acc + (curr.totalCost || 0);
        return acc + (curr.totalTokens || 0);
    }, 0);
  }, [data, metric]);

  const formatValue = (num) => {
    if (metric === "cost") return `$${num.toFixed(compact ? 2 : 4)}`;
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const getMetricLabel = () => {
    if (metric === "requests") return "Requests";
    if (metric === "cost") return "Cost (USD)";
    return "Tokens";
  };
    
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-2.5 rounded-lg shadow-xl text-xs z-50">
          <div className="flex items-center gap-2 mb-2">
            {data.logo ? (
              <img src={data.logo} alt="logo" className="w-4 h-4 object-contain" />
            ) : data.IconComponent ? (
              <data.IconComponent className="w-4 h-4" style={{ color: data.fill }} />
            ) : null}
            <p className="font-semibold text-gray-900 dark:text-gray-100">{label}</p>
          </div>
          <div className="space-y-0.5">
            <p className={`text-gray-600 dark:text-gray-400 ${metric === 'tokens' ? 'font-bold text-indigo-600 dark:text-indigo-400' : ''}`}>
              Tokens: <span className="font-medium text-gray-900 dark:text-gray-100">{data.totalTokens.toLocaleString()}</span>
            </p>
            <p className={`text-gray-600 dark:text-gray-400 ${metric === 'requests' ? 'font-bold text-indigo-600 dark:text-indigo-400' : ''}`}>
              Requests: <span className="font-medium text-gray-900 dark:text-gray-100">{data.requests}</span>
            </p>
            <p className={`text-gray-600 dark:text-gray-400 ${metric === 'cost' ? 'font-bold text-emerald-600 dark:text-emerald-400' : ''}`}>
              Cost: <span className="font-medium text-emerald-600 dark:text-emerald-400">${(data.totalCost || 0).toFixed(4)}</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomXAxisTick = ({ x, y, payload }) => {
    const item = data.find(d => d.name === payload.value);
    if (!item) return <g transform={`translate(${x},${y})`}><text x={0} y={0} dy={16} textAnchor="middle" fill="#666">{payload.value}</text></g>;
    
    return (
      <g transform={`translate(${x},${y})`}>
        {item.logo ? (
           <image href={item.logo} x={-8} y={5} height="16" width="16" />
        ) : item.IconComponent ? (
           <circle cx="0" cy="13" r="4" fill={item.fill} />
        ) : null}
        <text x={0} y={35} dy={0} textAnchor="middle" fill="currentColor" className="text-[10px] fill-gray-500 dark:fill-gray-400 font-medium" fontSize={10}>
          {payload.value.length > 10 ? payload.value.substring(0, 8) + '..' : payload.value}
        </text>
      </g>
    );
  };

  return (
    <div className={`bg-white max-w-3xl dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 shadow-sm ${compact ? 'p-3 h-full flex flex-col' : 'p-4 mb-6'}`}>
      <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${compact ? 'mb-2' : 'mb-4'}`}>
        <div className="flex flex-col gap-2 w-full sm:w-auto">
            <div className="flex items-center justify-between w-full sm:w-auto gap-4">
                {!compact && (
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/10">
                            <BarChart3 className="text-indigo-600 dark:text-indigo-400" size={16} />
                        </div>
                        <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                            Model Analytics
                        </h2>
                    </div>
                )}
                
                <div className="flex gap-2">
                    {/* View Mode Toggle */}
                    <div className="flex bg-gray-100 dark:bg-zinc-800 rounded-lg p-0.5">
                    {['models', 'providers'].map((m) => (
                        <button
                            key={m}
                            onClick={() => setViewMode(m)}
                            className={`px-2 py-1 text-[10px] font-medium rounded-md transition-all capitalize ${
                                viewMode === m
                                    ? "bg-white dark:bg-zinc-700 text-gray-900 dark:text-white shadow-sm"
                                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                            }`}
                        >
                            {m}
                        </button>
                    ))}
                    </div>

                    {/* Metric Selector */}
                    <div className="flex bg-gray-100 dark:bg-zinc-800 rounded-lg p-0.5">
                    {[
                        { id: 'tokens', label: 'Tkn' },
                        { id: 'requests', label: 'Req' },
                        { id: 'cost', label: '$' }
                    ].map((m) => (
                        <button
                            key={m.id}
                            onClick={() => setMetric(m.id)}
                            className={`px-2 py-1 text-[10px] font-medium rounded-md transition-all ${
                                metric === m.id
                                    ? "bg-white dark:bg-zinc-700 text-gray-900 dark:text-white shadow-sm"
                                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                            }`}
                        >
                            {m.label}
                        </button>
                    ))}
                    </div>
                </div>
            </div>
        </div>
        
        <div className="flex bg-gray-100 dark:bg-zinc-800 rounded-lg p-0.5">
          {['today', 'week', 'month', 'lifetime'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-2 py-1 text-[10px] font-medium rounded-md transition-all capitalize ${
                period === p
                  ? "bg-white dark:bg-zinc-700 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className={`w-full ${compact ? 'flex-1 min-h-0' : 'h-[220px]'} overflow-hidden`}>
          <div className="w-full h-full overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-zinc-700">
            {loading ? (
            <div className="w-full h-full flex items-center justify-center">
                <Loader2 className="animate-spin text-indigo-600 dark:text-indigo-400" size={24} />
            </div>
            ) : data.length === 0 ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-600">
                <BarChart3 size={32} className="mb-2 opacity-20" />
                <p className="text-xs">No usage data</p>
            </div>
            ) : (
            <div style={{ width: `${Math.max(100, data.length * (compact ? 40 : 60))}px`, minWidth: '100%', height: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={data}
                    margin={{ top: 10, right: 10, left: 0, bottom: 20 }}
                >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                    <XAxis 
                    dataKey="name" 
                    tick={<CustomXAxisTick />}
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    height={50}
                    />
                    <YAxis 
                    tickFormatter={formatValue} 
                    tick={{ fill: 'currentColor', fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    width={metric === 'cost' ? 45 : 35}
                    className="text-gray-400 dark:text-gray-500"
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                    <Bar 
                    dataKey={metric === "requests" ? "requests" : metric === "cost" ? "totalCost" : "totalTokens"} 
                    radius={[3, 3, 0, 0]} 
                    maxBarSize={compact ? 30 : 40}
                    >
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                    </Bar>
                </BarChart>
                </ResponsiveContainer>
            </div>
            )}
        </div>
      </div>
      
      {/* Summary Footer */}
      {!loading && data.length > 0 && !compact && (
          <div className="flex items-center justify-between border-t border-gray-100 dark:border-zinc-800/50 pt-3 mt-1">
              <div className="text-xs text-gray-500 dark:text-gray-400">
                  Showing top {data.length} {viewMode} by {metric}
              </div>
              <div className="flex items-center gap-4 text-xs font-medium">
                  <div className="text-gray-900 dark:text-white">
                      Total {getMetricLabel()}: <span className="text-indigo-600 dark:text-indigo-400">{metric === 'cost' ? `$${totalValue.toFixed(4)}` : totalValue.toLocaleString()}</span>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}
