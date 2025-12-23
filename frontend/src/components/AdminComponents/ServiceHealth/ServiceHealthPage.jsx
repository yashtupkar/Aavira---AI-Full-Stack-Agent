import React, { useState, useEffect } from "react";
import axios from "axios";
import { FiRefreshCw, FiActivity } from "react-icons/fi";
import AdminPageLayout from "../AdminPageLayout";
import ServiceStatusCard from "./ServiceStatusCard";

const ServiceHealthPage = () => {
  const [services, setServices] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const apiURL = import.meta.env.VITE_BASE_URL;
  const token = localStorage.getItem("token");

  const fetchStatus = async () => {
    try {
      const response = await axios.get(
        `${apiURL}/api/admin/service-health/status`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (response.data.success) {
        setServices(response.data.data);
      }
      const statsRes = await axios.get(
        `${apiURL}/api/admin/service-health/stats?days=7`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (statsRes.data.success) {
        setStats(statsRes.data.data);
      }
    } catch (error) {
      console.error("Error fetching service status:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const response = await axios.post(
        `${apiURL}/api/admin/service-health/check`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (response.data.success) {
        // The check returns the results directly
        setServices(response.data.data);
      }
    } catch (error) {
      console.error("Error refreshing status:", error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <AdminPageLayout
      title="Service Health"
      subtitle="Monitor the status of integrated services and APIs"
      actions={
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className={`flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors ${
            refreshing ? "opacity-75 cursor-not-allowed" : ""
          }`}
        >
          <FiRefreshCw className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Checking..." : "Run Checks"}
        </button>
      }
    >
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <ServiceStatusCard key={service.serviceName} service={service} />
            ))}

            {services.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center h-64 text-gray-500">
                <FiActivity size={48} className="mb-4 opacity-50" />
                <p>No service health data available.</p>
                <button
                  onClick={handleRefresh}
                  className="mt-4 text-indigo-600 hover:text-indigo-500"
                >
                  Run initial check
                </button>
              </div>
            )}
          </div>

          <div className="mt-8 bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200 dark:border-zinc-800">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Uptime (7 days)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {stats.map((s) => (
                <div
                  key={s.serviceName}
                  className="p-4 rounded-lg bg-gray-50 dark:bg-zinc-800"
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      {s.serviceName}
                    </span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {s.uptime.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-gray-200 dark:bg-zinc-700 rounded">
                    <div
                      className={`h-2 rounded ${
                        s.uptime >= 99
                          ? "bg-green-500"
                          : s.uptime >= 95
                          ? "bg-yellow-500"
                          : "bg-red-500"
                      }`}
                      style={{
                        width: `${Math.min(100, Math.max(0, s.uptime))}%`,
                      }}
                    />
                  </div>
                  <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Avg response: {Math.round(s.avgResponseTime)}ms
                  </div>
                </div>
              ))}
              {stats.length === 0 && (
                <p className="text-sm text-gray-500">No stats available.</p>
              )}
            </div>
          </div>

          {services.some((s) => s.status !== "operational") && (
            <div className="mt-6 p-4 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                Some services are degraded or down. Click on a card to view
                details and recommendations.
              </p>
            </div>
          )}
        </>
      )}
    </AdminPageLayout>
  );
};

export default ServiceHealthPage;
