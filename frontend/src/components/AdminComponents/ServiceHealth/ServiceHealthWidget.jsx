import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  FiCheckCircle,
  FiAlertTriangle,
  FiXCircle,
  FiActivity,
} from "react-icons/fi";

const ServiceHealthWidget = () => {
  const [status, setStatus] = useState({
    operational: 0,
    degraded: 0,
    down: 0,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const apiURL = import.meta.env.VITE_BASE_URL;
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await axios.get(
          `${apiURL}/api/admin/service-health/status`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (response.data.success) {
          const services = response.data.data;
          const stats = services.reduce(
            (acc, curr) => {
              acc.total++;
              if (curr.status === "operational") acc.operational++;
              else if (curr.status === "degraded") acc.degraded++;
              else if (curr.status === "down") acc.down++;
              return acc;
            },
            { operational: 0, degraded: 0, down: 0, total: 0 }
          );
          setStatus(stats);
        }
      } catch (error) {
        console.error("Error fetching service health widget:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
  }, [apiURL]);

  if (loading)
    return (
      <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-gray-200 dark:border-zinc-800 animate-pulse h-40"></div>
    );

  return (
    <div
      onClick={() => navigate("/admin/service-health")}
      className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-gray-200 dark:border-zinc-800 cursor-pointer hover:border-indigo-500 dark:hover:border-indigo-500 transition-colors"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            System Status
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Real-time service monitoring
          </p>
        </div>
        <div
          className={`p-2 rounded-lg ${
            status.down > 0
              ? "bg-red-100 text-red-600"
              : status.degraded > 0
              ? "bg-yellow-100 text-yellow-600"
              : "bg-green-100 text-green-600"
          }`}
        >
          {status.down > 0 ? (
            <FiXCircle size={20} />
          ) : status.degraded > 0 ? (
            <FiAlertTriangle size={20} />
          ) : (
            <FiCheckCircle size={20} />
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-4">
        <div className="text-center p-2 rounded-lg bg-green-50 dark:bg-green-900/20">
          <div className="text-xl font-bold text-green-600 dark:text-green-400">
            {status.operational}
          </div>
          <div className="text-xs text-green-700 dark:text-green-300">
            Operational
          </div>
        </div>
        <div className="text-center p-2 rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
          <div className="text-xl font-bold text-yellow-600 dark:text-yellow-400">
            {status.degraded}
          </div>
          <div className="text-xs text-yellow-700 dark:text-yellow-300">
            Degraded
          </div>
        </div>
        <div className="text-center p-2 rounded-lg bg-red-50 dark:bg-red-900/20">
          <div className="text-xl font-bold text-red-600 dark:text-red-400">
            {status.down}
          </div>
          <div className="text-xs text-red-700 dark:text-red-300">Down</div>
        </div>
      </div>
    </div>
  );
};

export default ServiceHealthWidget;
