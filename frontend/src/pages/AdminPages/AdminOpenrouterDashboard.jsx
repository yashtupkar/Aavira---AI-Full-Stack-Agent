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
  Server,
  Shield,
  Layers
} from "lucide-react";
import AdminPageLayout from "../../components/AdminComponents/AdminPageLayout";
import StatCard from "../../components/AdminComponents/StatCard";

export default function OpenRouterDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [creditsData, setCreditsData] = useState(null);
  const [activitiesData, setActivitiesData] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);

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

  const OverviewTab = () => (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={<Wallet size={24} />}
          title="Current Balance"
          value={creditsData?.formatted?.currentBalance || "$0.00"}
          iconClassName="text-blue-600 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-400"
          isPositive={true}
        />
        <StatCard
          icon={<Clock size={24} />}
          title="Daily Usage"
          value={creditsData?.formatted?.usageDaily || "$0.000000"}
          iconClassName="text-orange-600 bg-orange-50 dark:bg-orange-500/10 dark:text-orange-400"
          isPositive={false}
        />
        <StatCard
          icon={<Calendar size={24} />}
          title="Monthly Usage"
          value={creditsData?.formatted?.usageMonthly || "$0.000000"}
          iconClassName="text-purple-600 bg-purple-50 dark:bg-purple-500/10 dark:text-purple-400"
          isPositive={false}
        />
        <StatCard
          icon={<Activity size={24} />}
          title="Lifetime Usage"
          value={creditsData?.formatted?.lifetimeUsage || "$0.000000"}
          iconClassName="text-green-600 bg-green-50 dark:bg-green-500/10 dark:text-green-400"
          isPositive={true}
        />
      </div>

      {/* Account Info Card */}
      {activitiesData && (
        <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-zinc-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Account Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Account Label
              </div>
              <div className="text-base font-medium text-gray-900 dark:text-white font-mono bg-gray-50 dark:bg-zinc-800 px-3 py-2 rounded-lg border border-gray-100 dark:border-zinc-700">
                {activitiesData.account.label || "Default"}
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Account Type
              </div>
              <div>
                <span
                  className={`inline-flex items-center gap-1 text-sm px-3 py-2 rounded-lg font-medium ${
                    activitiesData.account.isFreeTier
                      ? "bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-zinc-300"
                      : "bg-indigo-100 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300"
                  }`}
                >
                  {activitiesData.account.isFreeTier
                    ? "🆓 Free Tier"
                    : "⭐ Premium"}
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Rate Limit
              </div>
              <div className="text-base font-medium text-gray-900 dark:text-white bg-gray-50 dark:bg-zinc-800 px-3 py-2 rounded-lg border border-gray-100 dark:border-zinc-700">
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
        <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-zinc-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Usage Breakdown
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(activitiesData.activities.recentUsage).map(
              ([period, data]) => (
                <div
                  key={period}
                  className="p-4 bg-gray-50 dark:bg-zinc-800/50 rounded-xl border border-gray-100 dark:border-zinc-800"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                    <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                      {period === "today"
                        ? "Today"
                        : period === "thisWeek"
                        ? "This Week"
                        : period === "thisMonth"
                        ? "This Month"
                        : "Lifetime"}
                    </div>
                  </div>
                  <div className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    {data.formatted}
                  </div>
                  {data.trend && (
                    <div
                      className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
                        data.trend === "active" || data.trend === "increasing"
                          ? "bg-green-100 dark:bg-green-500/10 text-green-700 dark:text-green-400"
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-indigo-50 dark:bg-indigo-500/5 rounded-xl p-6 border border-indigo-100 dark:border-indigo-500/10">
            <div className="text-sm font-medium text-indigo-600 dark:text-indigo-400 mb-2">
              Usage Percentage
            </div>
            <div className="text-3xl font-bold text-indigo-900 dark:text-indigo-100 mb-2">
              {activitiesData.statistics.usagePercentage}%
            </div>
            <div className="text-xs text-indigo-600/80 dark:text-indigo-400/80">
              of total credits added
            </div>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-500/5 rounded-xl p-6 border border-emerald-100 dark:border-emerald-500/10">
            <div className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mb-2">
              Total Added
            </div>
            <div className="text-3xl font-bold text-emerald-900 dark:text-emerald-100 mb-2">
              ${activitiesData.statistics.totalCreditsAdded.toFixed(2)}
            </div>
            <div className="text-xs text-emerald-600/80 dark:text-emerald-400/80">
              lifetime credits purchased
            </div>
          </div>
          <div className="bg-amber-50 dark:bg-amber-500/5 rounded-xl p-6 border border-amber-100 dark:border-amber-500/10">
            <div className="text-sm font-medium text-amber-600 dark:text-amber-400 mb-2">
              Daily Average
            </div>
            <div className="text-3xl font-bold text-amber-900 dark:text-amber-100 mb-2">
              ${activitiesData.statistics.dailyAverage}
            </div>
            <div className="text-xs text-amber-600/80 dark:text-amber-400/80">
              average daily spend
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
        <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-zinc-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Credit History
          </h3>
          <div className="space-y-3">
            {activitiesData.activities.creditHistory.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-zinc-800/50 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors border border-gray-100 dark:border-zinc-800"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-500/10 flex items-center justify-center">
                    <ArrowDownRight className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {transaction.description}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {transaction.date}
                    </div>
                  </div>
                </div>
                <div className="text-sm font-semibold text-green-600 dark:text-green-400">
                  {transaction.formatted}
                </div>
              </div>
            ))}
            {activitiesData.activities.creditHistory.length === 0 && (
               <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No credit history found
               </div>
            )}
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
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-zinc-800">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <Zap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Usage Projections
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-blue-50 dark:bg-blue-500/5 rounded-xl border border-blue-100 dark:border-blue-500/10">
                <div className="text-sm text-blue-600 dark:text-blue-400 mb-1">
                  Daily Cost
                </div>
                <div className="text-xl font-bold text-blue-900 dark:text-blue-100">
                  ${analyticsData.projections.dailyCost}
                </div>
              </div>
              <div className="p-4 bg-purple-50 dark:bg-purple-500/5 rounded-xl border border-purple-100 dark:border-purple-500/10">
                <div className="text-sm text-purple-600 dark:text-purple-400 mb-1">
                  Monthly Cost
                </div>
                <div className="text-xl font-bold text-purple-900 dark:text-purple-100">
                  ${analyticsData.projections.monthlyCost.toFixed(6)}
                </div>
              </div>
              <div className="p-4 bg-green-50 dark:bg-green-500/5 rounded-xl border border-green-100 dark:border-green-500/10">
                <div className="text-sm text-green-600 dark:text-green-400 mb-1">
                  Remaining Days
                </div>
                <div className="text-xl font-bold text-green-900 dark:text-green-100">
                  {analyticsData.projections.remainingDays}
                </div>
              </div>
              <div className="p-4 bg-orange-50 dark:bg-orange-500/5 rounded-xl border border-orange-100 dark:border-orange-500/10">
                <div className="text-sm text-orange-600 dark:text-orange-400 mb-1">
                  Burn Rate
                </div>
                <div className="text-xl font-bold text-orange-900 dark:text-orange-100">
                  ${analyticsData.projections.burnRate.toFixed(6)}
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-zinc-800">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Recommendations
            </h3>
            <div className="space-y-3">
              {analyticsData.recommendations.map((rec, index) => (
                <div
                  key={index}
                  className="p-4 bg-indigo-50 dark:bg-indigo-500/5 border border-indigo-100 dark:border-indigo-500/10 rounded-xl"
                >
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mt-0.5" />
                    <div>
                      <div className="text-sm font-medium text-indigo-900 dark:text-indigo-100 mb-1">
                        {rec.message}
                      </div>
                      <div className="text-sm text-indigo-700 dark:text-indigo-300">
                        {rec.suggestion}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {analyticsData.recommendations.length === 0 && (
                 <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                    No recommendations available at this time.
                 </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );

  return (
    <AdminPageLayout
      title="OpenRouter Dashboard"
      subtitle="Monitor your OpenRouter API usage and credits"
      actions={
        <button
          onClick={fetchAllData}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors shadow-sm text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw
            size={18}
            className={`${loading ? "animate-spin" : ""}`}
          />
          <span>Refresh</span>
        </button>
      }
    >
      {/* Tabs */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-1 mb-6 inline-flex shadow-sm">
         {["overview", "activities", "analytics"].map((tab) => (
            <button
               key={tab}
               onClick={() => setActiveTab(tab)}
               className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab
                     ? "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                     : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-zinc-800"
               }`}
            >
               {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
         ))}
      </div>

      {/* Content */}
      <div className="min-h-[400px]">
         {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-start gap-3">
               <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5" />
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
            <div className="flex items-center justify-center py-20">
               <div className="flex flex-col items-center gap-3">
                  <RefreshCw className="w-8 h-8 text-indigo-600 dark:text-indigo-400 animate-spin" />
                  <p className="text-gray-500 dark:text-gray-400">Loading dashboard data...</p>
               </div>
            </div>
         )}

         {!loading && !creditsData && !error && (
            <div className="text-center py-20">
               <Activity className="w-12 h-12 text-gray-300 dark:text-zinc-600 mx-auto mb-4" />
               <p className="text-gray-500 dark:text-zinc-400">
                  No data available. Click refresh to load.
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
    </AdminPageLayout>
  );
}