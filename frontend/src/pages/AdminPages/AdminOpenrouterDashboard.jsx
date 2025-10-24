// import React, { useState, useEffect } from "react";
// import {
//   DollarSign,
//   TrendingUp,
//   Activity,
//   Calendar,
//   CreditCard,
//   AlertCircle,
//   RefreshCw,
//   Clock,
//   Zap,
//   BarChart3,
//   ArrowUpRight,
//   ArrowDownRight,
//   Info,
// } from "lucide-react";

// export default function AdminOpenrouterDashboard() {
//   const [activeTab, setActiveTab] = useState("overview");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [creditsData, setCreditsData] = useState(null);
//   const [activitiesData, setActivitiesData] = useState(null);
//   const [analyticsData, setAnalyticsData] = useState(null);

//     const apiURL = import.meta.env.VITE_BASE_URL;


//   const fetchCredits = async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const response = await fetch(`${apiURL}/api/openrouter/credits`);
//       const data = await response.json();
//       if (data.success) {
//         setCreditsData(data.data);
//       } else {
//         setError(data.message);
//       }
//     } catch (err) {
//       setError("Failed to fetch credits data");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchActivities = async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const response = await fetch(`${apiURL}/api/openrouter/activities`);
//       const data = await response.json();
//       if (data.success) {
//         setActivitiesData(data.data);
//       } else {
//         setError(data.message);
//       }
//     } catch (err) {
//       setError("Failed to fetch activities data");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchAnalytics = async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const response = await fetch(`${apiURL}/api/openrouter/usage-analytics`);
//       const data = await response.json();
//       if (data.success) {
//         setAnalyticsData(data.data);
//       } else {
//         setError(data.message);
//       }
//     } catch (err) {
//       setError("Failed to fetch analytics data");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchAllData = () => {
//     fetchCredits();
//     fetchActivities();
//     fetchAnalytics();
//   };

//   useEffect(() => {
//     fetchAllData();
//   }, []);

//   const StatCard = ({ icon: Icon, title, value, subtitle, trend }) => (
//     <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-zinc-700">
//       <div className="flex items-start justify-between">
//         <div className="flex-1">
//           <div className="flex items-center gap-2 mb-2">
//             <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
//             <span className="text-sm font-medium text-gray-600 dark:text-zinc-400">
//               {title}
//             </span>
//           </div>
//           <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
//             {value}
//           </div>
//           {subtitle && (
//             <div className="text-sm text-gray-500 dark:text-zinc-500">
//               {subtitle}
//             </div>
//           )}
//         </div>
//         {trend && (
//           <div
//             className={`flex items-center gap-1 text-sm font-medium ${
//               trend > 0
//                 ? "text-red-600 dark:text-red-400"
//                 : "text-green-600 dark:text-green-400"
//             }`}
//           >
//             {trend > 0 ? (
//               <ArrowUpRight className="w-4 h-4" />
//             ) : (
//               <ArrowDownRight className="w-4 h-4" />
//             )}
//             {Math.abs(trend)}%
//           </div>
//         )}
//       </div>
//     </div>
//   );

//   const OverviewTab = () => (
//     <div className="space-y-6">
//       {/* Stats Grid */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//         <StatCard
//           icon={DollarSign}
//           title="Current Balance"
//           value={creditsData?.formatted?.currentBalance || "$0.00"}
//           subtitle="Available credits"
//         />
//         <StatCard
//           icon={TrendingUp}
//           title="Daily Usage"
//           value={creditsData?.formatted?.usageDaily || "$0.000000"}
//           subtitle="Last 24 hours"
//         />
//         <StatCard
//           icon={Calendar}
//           title="Monthly Usage"
//           value={creditsData?.formatted?.usageMonthly || "$0.000000"}
//           subtitle="This month"
//         />
//         <StatCard
//           icon={Activity}
//           title="Lifetime Usage"
//           value={creditsData?.formatted?.lifetimeUsage || "$0.000000"}
//           subtitle="Total spent"
//         />
//       </div>

//       {/* Account Info */}
//       {activitiesData && (
//         <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-zinc-700">
//           <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
//             <Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />
//             Account Information
//           </h3>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <div className="space-y-3">
//               <div className="flex justify-between items-center">
//                 <span className="text-sm text-gray-600 dark:text-zinc-400">
//                   Account Label
//                 </span>
//                 <span className="text-sm font-medium text-gray-900 dark:text-white">
//                   {activitiesData.account.label || "Default"}
//                 </span>
//               </div>
//               <div className="flex justify-between items-center">
//                 <span className="text-sm text-gray-600 dark:text-zinc-400">
//                   Account Type
//                 </span>
//                 <span
//                   className={`text-xs px-2 py-1 rounded-full font-medium ${
//                     activitiesData.account.isFreeTier
//                       ? "bg-gray-100 dark:bg-zinc-700 text-gray-700 dark:text-zinc-300"
//                       : "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
//                   }`}
//                 >
//                   {activitiesData.account.isFreeTier ? "Free Tier" : "Premium"}
//                 </span>
//               </div>
//             </div>
//             <div className="space-y-3">
//               <div className="flex justify-between items-center">
//                 <span className="text-sm text-gray-600 dark:text-zinc-400">
//                   Rate Limit
//                 </span>
//                 <span className="text-sm font-medium text-gray-900 dark:text-white">
//                   {activitiesData.account.rateLimit || "Unlimited"}
//                 </span>
//               </div>
//               <div className="flex justify-between items-center">
//                 <span className="text-sm text-gray-600 dark:text-zinc-400">
//                   Credit Limit
//                 </span>
//                 <span className="text-sm font-medium text-gray-900 dark:text-white">
//                   {activitiesData.limits.creditLimit || "No limit"}
//                 </span>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Usage Breakdown */}
//       {activitiesData?.activities?.recentUsage && (
//         <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-zinc-700">
//           <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
//             <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
//             Usage Breakdown
//           </h3>
//           <div className="space-y-4">
//             {Object.entries(activitiesData.activities.recentUsage).map(
//               ([period, data]) => (
//                 <div
//                   key={period}
//                   className="flex items-center justify-between p-3 bg-gray-50 dark:bg-zinc-900 rounded-lg"
//                 >
//                   <div className="flex items-center gap-3">
//                     <Clock className="w-4 h-4 text-gray-400 dark:text-zinc-500" />
//                     <div>
//                       <div className="text-sm font-medium text-gray-900 dark:text-white capitalize">
//                         {period.replace(/([A-Z])/g, " $1").trim()}
//                       </div>
//                       <div className="text-xs text-gray-500 dark:text-zinc-500 capitalize">
//                         {data.trend}
//                       </div>
//                     </div>
//                   </div>
//                   <div className="text-right">
//                     <div className="text-sm font-semibold text-gray-900 dark:text-white">
//                       {data.formatted}
//                     </div>
//                   </div>
//                 </div>
//               )
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );

//   const ActivitiesTab = () => (
//     <div className="space-y-6">
//       {/* Credit History */}
//       {activitiesData?.activities?.creditHistory && (
//         <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-zinc-700">
//           <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
//             <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
//             Credit History
//           </h3>
//           <div className="space-y-3">
//             {activitiesData.activities.creditHistory.map((transaction) => (
//               <div
//                 key={transaction.id}
//                 className="flex items-center justify-between p-4 bg-gray-50 dark:bg-zinc-900 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
//               >
//                 <div className="flex items-center gap-3">
//                   <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
//                     <ArrowDownRight className="w-5 h-5 text-green-600 dark:text-green-400" />
//                   </div>
//                   <div>
//                     <div className="text-sm font-medium text-gray-900 dark:text-white">
//                       {transaction.description}
//                     </div>
//                     <div className="text-xs text-gray-500 dark:text-zinc-500">
//                       {transaction.date}
//                     </div>
//                   </div>
//                 </div>
//                 <div className="text-sm font-semibold text-green-600 dark:text-green-400">
//                   {transaction.formatted}
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}

//       {/* Statistics */}
//       {activitiesData?.statistics && (
//         <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-zinc-700">
//           <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
//             <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
//             Statistics
//           </h3>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <div className="p-4 bg-gray-50 dark:bg-zinc-900 rounded-lg">
//               <div className="text-sm text-gray-600 dark:text-zinc-400 mb-1">
//                 Total Credits Added
//               </div>
//               <div className="text-xl font-bold text-gray-900 dark:text-white">
//                 ${activitiesData.statistics.totalCreditsAdded.toFixed(2)}
//               </div>
//             </div>
//             <div className="p-4 bg-gray-50 dark:bg-zinc-900 rounded-lg">
//               <div className="text-sm text-gray-600 dark:text-zinc-400 mb-1">
//                 Total Spent
//               </div>
//               <div className="text-xl font-bold text-gray-900 dark:text-white">
//                 ${activitiesData.statistics.totalSpent.toFixed(6)}
//               </div>
//             </div>
//             <div className="p-4 bg-gray-50 dark:bg-zinc-900 rounded-lg">
//               <div className="text-sm text-gray-600 dark:text-zinc-400 mb-1">
//                 Usage Percentage
//               </div>
//               <div className="text-xl font-bold text-gray-900 dark:text-white">
//                 {activitiesData.statistics.usagePercentage}%
//               </div>
//             </div>
//             <div className="p-4 bg-gray-50 dark:bg-zinc-900 rounded-lg">
//               <div className="text-sm text-gray-600 dark:text-zinc-400 mb-1">
//                 Daily Average
//               </div>
//               <div className="text-xl font-bold text-gray-900 dark:text-white">
//                 ${activitiesData.statistics.dailyAverage}
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );

//   const AnalyticsTab = () => (
//     <div className="space-y-6">
//       {analyticsData && (
//         <>
//           {/* Projections */}
//           <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-zinc-700">
//             <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
//               <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
//               Usage Projections
//             </h3>
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//               <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 rounded-lg">
//                 <div className="text-sm text-blue-700 dark:text-blue-300 mb-1">
//                   Daily Cost
//                 </div>
//                 <div className="text-xl font-bold text-blue-900 dark:text-blue-100">
//                   ${analyticsData.projections.dailyCost}
//                 </div>
//               </div>
//               <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 rounded-lg">
//                 <div className="text-sm text-purple-700 dark:text-purple-300 mb-1">
//                   Monthly Cost
//                 </div>
//                 <div className="text-xl font-bold text-purple-900 dark:text-purple-100">
//                   ${analyticsData.projections.monthlyCost.toFixed(6)}
//                 </div>
//               </div>
//               <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 rounded-lg">
//                 <div className="text-sm text-green-700 dark:text-green-300 mb-1">
//                   Remaining Days
//                 </div>
//                 <div className="text-xl font-bold text-green-900 dark:text-green-100">
//                   {analyticsData.projections.remainingDays}
//                 </div>
//               </div>
//               <div className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 rounded-lg">
//                 <div className="text-sm text-orange-700 dark:text-orange-300 mb-1">
//                   Burn Rate
//                 </div>
//                 <div className="text-xl font-bold text-orange-900 dark:text-orange-100">
//                   ${analyticsData.projections.burnRate.toFixed(6)}
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Recommendations */}
//           <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-zinc-700">
//             <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
//               <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
//               Recommendations
//             </h3>
//             <div className="space-y-3">
//               {analyticsData.recommendations.map((rec, index) => (
//                 <div
//                   key={index}
//                   className="p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg"
//                 >
//                   <div className="flex items-start gap-3">
//                     <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
//                     <div>
//                       <div className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
//                         {rec.message}
//                       </div>
//                       <div className="text-sm text-blue-700 dark:text-blue-300">
//                         {rec.suggestion}
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </>
//       )}
//     </div>
//   );

//   return (
//     <div className="min-h-screen bg-gray-50 dark:bg-zinc-950">
//       {/* Header */}
//       <div className="bg-white dark:bg-zinc-900 border-b border-gray-200 dark:border-zinc-800">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
//           <div className="flex items-center justify-between">
//             <div>
//               <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
//                 OpenRouter Dashboard
//               </h1>
//               <p className="text-sm text-gray-600 dark:text-zinc-400 mt-1">
//                 Monitor your API usage and credits
//               </p>
//             </div>
//             <button
//               onClick={fetchAllData}
//               disabled={loading}
//               className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
//             >
//               <RefreshCw
//                 className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
//               />
//               Refresh
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Tabs */}
//       <div className="bg-white dark:bg-zinc-900 border-b border-gray-200 dark:border-zinc-800">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex space-x-8">
//             {["overview", "activities", "analytics"].map((tab) => (
//               <button
//                 key={tab}
//                 onClick={() => setActiveTab(tab)}
//                 className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
//                   activeTab === tab
//                     ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
//                     : "border-transparent text-gray-600 hover:text-gray-900 dark:text-zinc-400 dark:hover:text-white"
//                 }`}
//               >
//                 {tab.charAt(0).toUpperCase() + tab.slice(1)}
//               </button>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* Content */}
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {error && (
//           <div className="mb-6 p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
//             <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5" />
//             <div>
//               <div className="text-sm font-medium text-red-900 dark:text-red-100">
//                 Error
//               </div>
//               <div className="text-sm text-red-700 dark:text-red-300">
//                 {error}
//               </div>
//             </div>
//           </div>
//         )}

//         {loading && !creditsData && (
//           <div className="flex items-center justify-center py-12">
//             <RefreshCw className="w-8 h-8 text-blue-600 dark:text-blue-400 animate-spin" />
//           </div>
//         )}

//         {!loading && !creditsData && !error && (
//           <div className="text-center py-12">
//             <Activity className="w-12 h-12 text-gray-400 dark:text-zinc-600 mx-auto mb-4" />
//             <p className="text-gray-600 dark:text-zinc-400">
//               No data available. Click refresh to load.
//             </p>
//           </div>
//         )}

//         {creditsData && (
//           <>
//             {activeTab === "overview" && <OverviewTab />}
//             {activeTab === "activities" && <ActivitiesTab />}
//             {activeTab === "analytics" && <AnalyticsTab />}
//           </>
//         )}
//       </div>

//       {/* Footer */}
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
//         <div className="text-center text-sm text-gray-500 dark:text-zinc-500">
//           Last updated: {new Date().toLocaleString()}
//         </div>
//       </div>
//     </div>
//   );
// }


import React, { useState, useEffect } from "react";
import {
  DollarSign,
  TrendingUp,
  Activity,
  Calendar,
  CreditCard,
  AlertCircle,
  RefreshCw,
  Clock,
  Zap,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Info,
  TrendingDown,
  Wallet,
  Shuffle,
} from "lucide-react";

export default function OpenRouterDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [creditsData, setCreditsData] = useState(null);
  const [activitiesData, setActivitiesData] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);

  // Replace with your actual API base URL
   const apiURL = import.meta.env.VITE_BASE_URL;


  const fetchCredits = async () => {
    try {
      const response = await fetch(`${apiURL}/api/openrouter/credits`);
      const data = await response.json();
      if (data.success) {
        setCreditsData(data.data);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Failed to fetch credits data: " + err.message);
    }
  };

  const fetchActivities = async () => {
    try {
      const response = await fetch(`${apiURL}/api/openrouter/activities`);
      const data = await response.json();
      if (data.success) {
        setActivitiesData(data.data);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Failed to fetch activities data: " + err.message);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await fetch(`${apiURL}/api/openrouter/usage-analytics`);
      const data = await response.json();
      if (data.success) {
        setAnalyticsData(data.data);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Failed to fetch analytics data: " + err.message);
    }
  };

  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    await Promise.all([fetchCredits(), fetchActivities(), fetchAnalytics()]);
    setLoading(false);
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const StatCard = ({
    icon: Icon,
    title,
    value,
    subtitle,
    trend,
    trendValue,
  }) => (
    <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-zinc-700 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-sm font-medium text-gray-600 dark:text-zinc-400">
              {title}
            </span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
            {value}
          </div>
          {subtitle && (
            <div className="text-sm text-gray-500 dark:text-zinc-500">
              {subtitle}
            </div>
          )}
        </div>
        {trend && (
          <div
            className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
              trend === "active" || trend === "increasing"
                ? "bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400"
                : "bg-gray-100 dark:bg-zinc-700 text-gray-700 dark:text-zinc-300"
            }`}
          >
            {trend === "active" || trend === "increasing" ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            {trend}
          </div>
        )}
      </div>
    </div>
  );

  const OverviewTab = () => (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Wallet}
          title="Current Balance"
          value={creditsData?.formatted?.currentBalance || "$0.00"}
          subtitle="Available credits"
        />
        <StatCard
          icon={Clock}
          title="Daily Usage"
          value={creditsData?.formatted?.usageDaily || "$0.000000"}
          subtitle="Last 24 hours"
          trend={activitiesData?.activities?.recentUsage?.today?.trend}
        />
        <StatCard
          icon={Calendar}
          title="Monthly Usage"
          value={creditsData?.formatted?.usageMonthly || "$0.000000"}
          subtitle="This month"
          trend={activitiesData?.activities?.recentUsage?.thisMonth?.trend}
        />
        <StatCard
          icon={Activity}
          title="Lifetime Usage"
          value={creditsData?.formatted?.lifetimeUsage || "$0.000000"}
          subtitle="Total spent"
        />
      </div>

      {/* Account Info Card */}
      {activitiesData && (
        <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-zinc-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Account Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <div className="text-sm text-gray-600 dark:text-zinc-400">
                Account Label
              </div>
              <div className="text-base font-medium text-gray-900 dark:text-white font-mono bg-gray-50 dark:bg-zinc-900 px-3 py-2 rounded">
                {activitiesData.account.label || "Default"}
              </div>
            </div>
            <div className="space-y-3">
              <div className="text-sm text-gray-600 dark:text-zinc-400">
                Account Type
              </div>
              <div>
                <span
                  className={`inline-flex items-center gap-1 text-sm px-3 py-2 rounded-full font-medium ${
                    activitiesData.account.isFreeTier
                      ? "bg-gray-100 dark:bg-zinc-700 text-gray-700 dark:text-zinc-300"
                      : "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                  }`}
                >
                  {activitiesData.account.isFreeTier
                    ? "🆓 Free Tier"
                    : "⭐ Premium"}
                </span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="text-sm text-gray-600 dark:text-zinc-400">
                Rate Limit
              </div>
              <div className="text-base font-medium text-gray-900 dark:text-white">
                {activitiesData.account.rateLimit?.requests === -1
                  ? "∞ Unlimited"
                  : `${activitiesData.account.rateLimit?.requests} req/${activitiesData.account.rateLimit?.interval}`}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Usage Breakdown */}
      {activitiesData?.activities?.recentUsage && (
        <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-zinc-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Usage Breakdown
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(activitiesData.activities.recentUsage).map(
              ([period, data]) => (
                <div
                  key={period}
                  className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-zinc-900 dark:to-zinc-800 rounded-lg border border-gray-200 dark:border-zinc-700"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4 text-gray-500 dark:text-zinc-400" />
                    <div className="text-xs font-medium text-gray-600 dark:text-zinc-400 uppercase tracking-wide">
                      {period === "today"
                        ? "Today"
                        : period === "thisWeek"
                        ? "This Week"
                        : period === "thisMonth"
                        ? "This Month"
                        : "Lifetime"}
                    </div>
                  </div>
                  <div className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                    {data.formatted}
                  </div>
                  {data.trend && (
                    <div
                      className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
                        data.trend === "active" || data.trend === "increasing"
                          ? "bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400"
                          : "bg-gray-100 dark:bg-zinc-700 text-gray-600 dark:text-zinc-400"
                      }`}
                    >
                      {data.trend}
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Quick Stats */}
      {activitiesData?.statistics && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 rounded-lg p-6 border border-blue-200 dark:border-blue-800">
            <div className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-2">
              Usage Percentage
            </div>
            <div className="text-3xl font-bold text-blue-900 dark:text-blue-100 mb-2">
              {activitiesData.statistics.usagePercentage}%
            </div>
            <div className="text-xs text-blue-600 dark:text-blue-400">
              of total credits added
            </div>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 rounded-lg p-6 border border-green-200 dark:border-green-800">
            <div className="text-sm font-medium text-green-700 dark:text-green-300 mb-2">
              Total Added
            </div>
            <div className="text-3xl font-bold text-green-900 dark:text-green-100 mb-2">
              ${activitiesData.statistics.totalCreditsAdded.toFixed(2)}
            </div>
            <div className="text-xs text-green-600 dark:text-green-400">
              lifetime credits purchased
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 rounded-lg p-6 border border-purple-200 dark:border-purple-800">
            <div className="text-sm font-medium text-purple-700 dark:text-purple-300 mb-2">
              Remaining
            </div>
            <div className="text-3xl font-bold text-purple-900 dark:text-purple-100 mb-2">
              ${activitiesData.statistics.remainingCredits.toFixed(2)}
            </div>
            <div className="text-xs text-purple-600 dark:text-purple-400">
              available balance
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const ActivitiesTab = () => (
    <div className="space-y-6">
      {/* Credit History */}
      {activitiesData?.activities?.creditHistory && (
        <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-zinc-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Credit History
          </h3>
          <div className="space-y-3">
            {activitiesData.activities.creditHistory.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-zinc-900 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors border border-gray-200 dark:border-zinc-700"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                    <ArrowDownRight className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {transaction.description}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-zinc-500 flex items-center gap-1 mt-1">
                      <Clock className="w-3 h-3" />
                      {transaction.date}
                    </div>
                  </div>
                </div>
                <div className="text-lg font-bold text-green-600 dark:text-green-400">
                  {transaction.formatted}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Statistics Overview */}
      {activitiesData?.statistics && (
        <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-zinc-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Detailed Statistics
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-gray-50 dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-700">
              <div className="text-sm text-gray-600 dark:text-zinc-400 mb-1">
                Total Credits Added
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                ${activitiesData.statistics.totalCreditsAdded.toFixed(2)}
              </div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-700">
              <div className="text-sm text-gray-600 dark:text-zinc-400 mb-1">
                Total Spent
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                ${activitiesData.statistics.totalSpent.toFixed(6)}
              </div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-700">
              <div className="text-sm text-gray-600 dark:text-zinc-400 mb-1">
                Daily Average
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                ${activitiesData.statistics.dailyAverage}
              </div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-700">
              <div className="text-sm text-gray-600 dark:text-zinc-400 mb-1">
                Weekly Total
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                ${activitiesData.statistics.weeklyTotal.toFixed(6)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Usage by Period */}
      {activitiesData?.usage && (
        <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-zinc-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Usage Summary
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-zinc-900 rounded-lg">
              <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">
                Daily Usage
              </span>
              <span className="text-sm font-bold text-gray-900 dark:text-white">
                {activitiesData.usage.formatted.daily}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-zinc-900 rounded-lg">
              <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">
                Weekly Usage
              </span>
              <span className="text-sm font-bold text-gray-900 dark:text-white">
                {activitiesData.usage.formatted.weekly}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-zinc-900 rounded-lg">
              <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">
                Monthly Usage
              </span>
              <span className="text-sm font-bold text-gray-900 dark:text-white">
                {activitiesData.usage.formatted.monthly}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-zinc-900 rounded-lg">
              <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">
                Lifetime Usage
              </span>
              <span className="text-sm font-bold text-gray-900 dark:text-white">
                {activitiesData.usage.formatted.lifetime}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const AnalyticsTab = () => (
    <div className="space-y-6">
      {analyticsData && (
        <>
          {/* Projections */}
          <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-zinc-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Usage Projections ({analyticsData.period})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <div className="text-sm font-medium text-blue-700 dark:text-blue-300">
                    Daily Cost
                  </div>
                </div>
                <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                  ${analyticsData.projections.dailyCost}
                </div>
                <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                  projected for 30 days
                </div>
              </div>
              <div className="p-5 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 rounded-lg border border-purple-200 dark:border-purple-800">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  <div className="text-sm font-medium text-purple-700 dark:text-purple-300">
                    Monthly Cost
                  </div>
                </div>
                <div className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                  ${analyticsData.projections.monthlyCost.toFixed(6)}
                </div>
                <div className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                  this month
                </div>
              </div>
              <div className="p-5 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 rounded-lg border border-green-200 dark:border-green-800">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-5 h-5 text-green-600 dark:text-green-400" />
                  <div className="text-sm font-medium text-green-700 dark:text-green-300">
                    Remaining Days
                  </div>
                </div>
                <div className="text-2xl font-bold text-green-900 dark:text-green-100">
                  {typeof analyticsData.projections.remainingDays === "number"
                    ? analyticsData.projections.remainingDays.toLocaleString()
                    : analyticsData.projections.remainingDays}
                </div>
                <div className="text-xs text-green-600 dark:text-green-400 mt-1">
                  at current rate
                </div>
              </div>
              <div className="p-5 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 rounded-lg border border-orange-200 dark:border-orange-800">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                  <div className="text-sm font-medium text-orange-700 dark:text-orange-300">
                    Burn Rate
                  </div>
                </div>
                <div className="text-2xl font-bold text-orange-900 dark:text-orange-100">
                  ${analyticsData.projections.burnRate.toFixed(6)}
                </div>
                <div className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                  per day
                </div>
              </div>
            </div>
          </div>

          {/* Current Usage */}
          <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-zinc-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Current Usage Metrics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-700">
                <div className="text-xs text-gray-600 dark:text-zinc-400 mb-1">
                  Daily
                </div>
                <div className="text-xl font-bold text-gray-900 dark:text-white">
                  ${analyticsData.usage.daily.toFixed(6)}
                </div>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-700">
                <div className="text-xs text-gray-600 dark:text-zinc-400 mb-1">
                  Weekly
                </div>
                <div className="text-xl font-bold text-gray-900 dark:text-white">
                  ${analyticsData.usage.weekly.toFixed(6)}
                </div>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-700">
                <div className="text-xs text-gray-600 dark:text-zinc-400 mb-1">
                  Monthly
                </div>
                <div className="text-xl font-bold text-gray-900 dark:text-white">
                  ${analyticsData.usage.monthly.toFixed(6)}
                </div>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-700">
                <div className="text-xs text-gray-600 dark:text-zinc-400 mb-1">
                  Lifetime
                </div>
                <div className="text-xl font-bold text-gray-900 dark:text-white">
                  ${analyticsData.usage.lifetime.toFixed(6)}
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-white dark:bg-zinc-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-zinc-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Recommendations
            </h3>
            <div className="space-y-3">
              {analyticsData.recommendations.map((rec, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${
                    rec.type === "optimal"
                      ? "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800"
                      : rec.type === "high_usage"
                      ? "bg-orange-50 dark:bg-orange-950 border-orange-200 dark:border-orange-800"
                      : "bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 ${
                        rec.type === "optimal"
                          ? "text-green-600 dark:text-green-400"
                          : rec.type === "high_usage"
                          ? "text-orange-600 dark:text-orange-400"
                          : "text-blue-600 dark:text-blue-400"
                      }`}
                    >
                      <Info className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div
                        className={`text-sm font-semibold mb-1 ${
                          rec.type === "optimal"
                            ? "text-green-900 dark:text-green-100"
                            : rec.type === "high_usage"
                            ? "text-orange-900 dark:text-orange-100"
                            : "text-blue-900 dark:text-blue-100"
                        }`}
                      >
                        {rec.message}
                      </div>
                      <div
                        className={`text-sm ${
                          rec.type === "optimal"
                            ? "text-green-700 dark:text-green-300"
                            : rec.type === "high_usage"
                            ? "text-orange-700 dark:text-orange-300"
                            : "text-blue-700 dark:text-blue-300"
                        }`}
                      >
                        {rec.suggestion}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950">
      {/* Header */}
      <div className="bg-white dark:bg-zinc-900 border-b border-gray-200 dark:border-zinc-800 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                <div className="w-10 h-10  rounded-lg flex items-center justify-center">
                  <Shuffle className="w-8 h-8 text-gray-500" />
                </div>
                OpenRouter Dashboard
              </h1>
              <p className="text-sm text-gray-600 dark:text-zinc-400 mt-1">
                Monitor your API usage and credits in real-time
              </p>
            </div>
            <button
              onClick={fetchAllData}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-zinc-900 border-b border-gray-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {["overview", "activities", "analytics"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab
                    ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                    : "border-transparent text-gray-600 hover:text-gray-900 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-sm font-medium text-red-900 dark:text-red-100">
                Error
              </div>
              <div className="text-sm text-red-700 dark:text-red-300">
                {error}
              </div>
            </div>
          </div>
        )}

        {loading && !creditsData && (
          <div className="flex flex-col items-center justify-center py-20">
            <RefreshCw className="w-12 h-12 text-blue-600 dark:text-blue-400 animate-spin mb-4" />
            <p className="text-gray-600 dark:text-zinc-400">
              Loading your OpenRouter data...
            </p>
          </div>
        )}

        {!loading && !creditsData && !error && (
          <div className="text-center py-20">
            <Activity className="w-16 h-16 text-gray-400 dark:text-zinc-600 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-zinc-400 text-lg mb-2">
              No data available
            </p>
            <p className="text-gray-500 dark:text-zinc-500 text-sm">
              Click refresh to load your OpenRouter statistics
            </p>
          </div>
        )}

        {creditsData && (
          <>
            {activeTab === "overview" && <OverviewTab />}
            {activeTab === "activities" && <ActivitiesTab />}
            {activeTab === "analytics" && <AnalyticsTab />}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 border-t border-gray-200 dark:border-zinc-800">
        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-zinc-500">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Last updated: {new Date().toLocaleString()}
          </div>
          {activitiesData?.timestamps && (
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4" />
              Data: {activitiesData.timestamps.dataAsOf}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}