import axios from "axios";
import React, { useState, useEffect } from "react";
import {
  FiEye,
  FiEyeOff,
  FiEdit,
  FiTrash2,
  FiToggleLeft,
  FiToggleRight,
  FiPlus,
  FiSearch,
  FiRefreshCw,
  FiCopy,
  FiFilter,
  FiDownload,
  FiUpload,
  FiKey,
  FiActivity,
  FiSettings,
  FiBarChart2,
} from "react-icons/fi";
import { toast } from "react-hot-toast";

const ApiCard = ({
  api,
  selectedApis,
  setSelectedApis,
  startEditing,
  toggleApiStatus,
  copyToClipboard,
}) => {
  const [showCurrentKey, setShowCurrentKey] = useState(false);

  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border transition-all hover:shadow-md ${
        api.enabled
          ? "border-gray-200 dark:border-gray-700"
          : "border-gray-100 dark:border-gray-800 opacity-80"
      }`}
    >
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${
                api.enabled
                  ? "bg-blue-100 dark:bg-blue-900/30"
                  : "bg-gray-100 dark:bg-gray-700"
              }`}
            >
              <span
                className={`font-medium ${
                  api.enabled
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-gray-500 dark:text-gray-400"
                }`}
              >
                {api.name.charAt(0)}
              </span>
            </div>
            <div>
              <h3 className="font-semibold">{api.name}</h3>
              <span
                className={`text-xs px-2 py-1 rounded-full ${
                  api.environment === "production"
                    ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                    : "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400"
                }`}
              >
                {api.environment}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <input
              type="checkbox"
              checked={selectedApis.includes(api._id)}
              onChange={(e) => {
                if (e.target.checked) {
                  setSelectedApis([...selectedApis, api._id]);
                } else {
                  setSelectedApis(selectedApis.filter((id) => id !== api._id));
                }
              }}
              className="rounded text-blue-600 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="flex mb-4 items-center">
          {showCurrentKey ? (
            <span className="font-mono text-sm overflow-x-scroll max-w-[300px]">
              {api.apiKey}
            </span>
          ) : (
            <span className="font-mono text-sm text-gray-500 dark:text-gray-400">
              {`${api.apiKey.substring(0, 10)}...${api.apiKey.substring(
                api.apiKey.length - 3
              )}`}
            </span>
          )}
          <button
            onClick={() => setShowCurrentKey(!showCurrentKey)}
            className="ml-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            title={showCurrentKey ? "Hide API Key" : "Show Full API Key"}
          >
            {showCurrentKey ? <FiEyeOff size={16} /> : <FiEye size={16} />}
          </button>
          <button
            onClick={() => copyToClipboard(api.apiKey)}
            className="ml-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            title="Copy to clipboard"
          >
            <FiCopy size={16} />
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-700 pt-3">
          <div className="flex items-center gap-1">
            <span
              className={`inline-block w-2 h-2 rounded-full ${
                api.enabled ? "bg-green-500" : "bg-red-500"
              }`}
            ></span>
            <span className="text-xs">
              {api.enabled ? "Active" : "Inactive"}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => startEditing(api)}
              className="text-blue-500 hover:text-blue-700 dark:hover:text-blue-400 p-1"
              title="Edit"
            >
              <FiEdit size={16} />
            </button>
            <button
              onClick={() => toggleApiStatus(api._id)}
              className={`p-1 ${
                api.enabled
                  ? "text-green-500 hover:text-green-700 dark:hover:text-green-400"
                  : "text-yellow-500 hover:text-yellow-700 dark:hover:text-yellow-400"
              }`}
              title={api.enabled ? "Disable" : "Enable"}
            >
              {api.enabled ? (
                <FiToggleRight size={20} />
              ) : (
                <FiToggleLeft size={20} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


const ApiKeyManagementPanel = () => {

  // State management
  const [apis, setApis] = useState([]);
  const [newApi, setNewApi] = useState({
    name: "",
    description: "",
    enabled: true,
    usage: 0,
    lastUpdated: new Date().toISOString().split("T")[0],
    apiKey: "",
    rateLimit: 1000,
    environment: "production",
  });
  const [editingApi, setEditingApi] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [selectedApis, setSelectedApis] = useState([]);
  const [viewMode, setViewMode] = useState("grid");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    environment: "all",
    minUsage: "",
    permission: "all",
  });

  const apiURL = import.meta.env.VITE_BASE_URL;

  // Fetch APIs
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(`${apiURL}/api/all-apis`);
        setApis(response.data);
      } catch (error) {
        toast.error(
          "Error fetching API keys: " +
            (error.response?.data?.message || error.message)
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [apiURL]);

  // Filter APIs
  const filteredApis = apis.filter((api) => {
    const matchesSearch =
      api.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      api.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab =
      activeTab === "all" ||
      (activeTab === "active" && api.enabled) ||
      (activeTab === "inactive" && !api.enabled);
    const matchesEnv =
      filters.environment === "all" || api.environment === filters.environment;
    const matchesUsage =
      !filters.minUsage || api.usage >= parseInt(filters.minUsage);

    return matchesSearch && matchesTab && matchesEnv && matchesUsage;
  });

  // Handle adding new API
  const handleAddApi = async () => {
    try {
      if (!newApi.name || !newApi.apiKey) {
        toast.error("Name and API Key are required");
        return;
      }

      const response = await axios.post(`${apiURL}/api/add-api`, newApi);
      setApis([...apis, response.data]);
      toast.success("API added successfully!");
      setIsAdding(false);
      setNewApi({
        name: "",
        description: "",
        enabled: true,
        usage: 0,
        lastUpdated: new Date().toISOString().split("T")[0],
        apiKey: "",
        rateLimit: 1000,
        environment: "production",
      });
    } catch (error) {
      toast.error(
        "Error adding API: " + (error.response?.data?.message || error.message)
      );
    }
  };

  const toggleShowKey = (id) => {
    setApis(
      apis.map((api) =>
        api._id === id ? { ...api, showKey: !api.showKey } : api
      )
    );
  };
  // Toggle API status
  const toggleApiStatus = async (id) => {
    try {
      const apiToUpdate = apis.find((api) => api._id === id);
      const updatedStatus = !apiToUpdate.enabled;

      await axios.patch(`${apiURL}/api/update-api-status/${id}`, {
        enabled: updatedStatus,
      });

      setApis(
        apis.map((api) =>
          api._id === id ? { ...api, enabled: updatedStatus } : api
        )
      );
      toast.success(`API ${updatedStatus ? "enabled" : "disabled"}`);
    } catch (error) {
      toast.error(
        "Error updating API status: " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  // Start editing API
  const startEditing = (api) => {
    setEditingApi({ ...api });
  };

  // Save edited API
  const saveEdit = async () => {
    try {
      if (!editingApi.name) {
        toast.error("Name is required");
        return;
      }

      const response = await axios.put(
        `${apiURL}/api/update-api/${editingApi._id}`,
        editingApi
      );

      setApis(
        apis.map((api) => (api._id === editingApi._id ? response.data : api))
      );
      setEditingApi(null);
      toast.success("API updated successfully!");
    } catch (error) {
      toast.error(
        "Error updating API: " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  // Delete API
  const deleteApi = async (id) => {
    try {
      await axios.delete(`${apiURL}/api/delete-api/${id}`);
      setApis(apis.filter((api) => api._id !== id));
      toast.success("API deleted successfully!");
    } catch (error) {
      toast.error(
        "Error deleting API: " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  // Bulk actions
  const toggleAllSelected = (checked) => {
    setSelectedApis(checked ? filteredApis.map((api) => api._id) : []);
  };

  const bulkEnable = async () => {
    try {
      await axios.post(`${apiURL}/api/bulk-apis-update`, {
        ids: selectedApis,
        enabled: true,
      });
      setApis(
        apis.map((api) =>
          selectedApis.includes(api._id) ? { ...api, enabled: true } : api
        )
      );
      setSelectedApis([]);
      toast.success(`${selectedApis.length} APIs enabled`);
    } catch (error) {
      toast.error(
        "Error enabling APIs: " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  const bulkDisable = async () => {
    try {
      await axios.post(`${apiURL}/api/bulk-apis-update`, {
        ids: selectedApis,
        enabled: false,
      });
      setApis(
        apis.map((api) =>
          selectedApis.includes(api._id) ? { ...api, enabled: false } : api
        )
      );
      setSelectedApis([]);
      toast.success(`${selectedApis.length} APIs disabled`);
    } catch (error) {
      toast.error(
        "Error disabling APIs: " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  const bulkDelete = async () => {
    try {
      await axios.post(`${apiURL}/api/bulk-apis-delete`, { ids: selectedApis });
      setApis(apis.filter((api) => !selectedApis.includes(api._id)));
      setSelectedApis([]);
      toast.success(`${selectedApis.length} APIs deleted`);
    } catch (error) {
      toast.error(
        "Error deleting APIs: " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  // Copy to clipboard
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  // Stats calculation
  const totalApis = apis.length;
  const activeApis = apis.filter((api) => api.enabled).length;
  const totalUsage = apis.reduce((sum, api) => sum + (api.usage || 0), 0);
  const averageRateLimit =
    apis.length > 0
      ? Math.round(
          apis.reduce((sum, api) => sum + (api.rateLimit || 0), 0) / apis.length
        )
      : 0;
  const productionApis = apis.filter(
    (api) => api.environment === "production"
  ).length;

  return (
    <div className="min-h-screen dark:bg-black rounded-xl text-gray-900 dark:text-gray-100 p-4 md:p-6 transition-colors duration-200">
      {/* Notification */}

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
              APIs
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
              Manage and monitor all your APIs in one place
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <button
              onClick={() => {
                setIsAdding(true);
              }}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-lg shadow-md transition-all duration-200"
            >
              <FiPlus />
              <span>New API</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 transition-all hover:shadow-md hover:border-blue-200 dark:hover:border-blue-800">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Total APIs
                </p>
                <h3 className="text-2xl font-bold">{totalApis}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Across all environments
                </p>
              </div>
              <div className="bg-blue-100 dark:bg-blue-900/50 p-3 rounded-full">
                <FiKey className="text-blue-600 dark:text-blue-400" size={20} />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 transition-all hover:shadow-md hover:border-green-200 dark:hover:border-green-800">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Active APIs
                </p>
                <h3 className="text-2xl font-bold">{activeApis}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {Math.round((activeApis / totalApis) * 100)}% of total
                </p>
              </div>
              <div className="bg-green-100 dark:bg-green-900/50 p-3 rounded-full">
                <FiActivity
                  className="text-green-600 dark:text-green-400"
                  size={20}
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 transition-all hover:shadow-md hover:border-purple-200 dark:hover:border-purple-800">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Total Usage
                </p>
                <h3 className="text-2xl font-bold">
                  {totalUsage.toLocaleString()}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Requests this month
                </p>
              </div>
              <div className="bg-purple-100 dark:bg-purple-900/50 p-3 rounded-full">
                <FiBarChart2
                  className="text-purple-600 dark:text-purple-400"
                  size={20}
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 transition-all hover:shadow-md hover:border-yellow-200 dark:hover:border-yellow-800">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Production APIs
                </p>
                <h3 className="text-2xl font-bold">{productionApis}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Live services
                </p>
              </div>
              <div className="bg-yellow-100 dark:bg-yellow-900/50 p-3 rounded-full">
                <svg
                  className="w-5 h-5 text-yellow-600 dark:text-yellow-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-4 py-2 text-xs rounded-lg flex items-center gap-2 transition-colors ${
                activeTab === "all"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
              }`}
            >
              <span>All</span>
              <span className="text-xs bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-full">
                {apis.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("active")}
              className={`px-4 py-2 text-xs rounded-lg flex items-center gap-2 transition-colors ${
                activeTab === "active"
                  ? "bg-green-600 text-white"
                  : "bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
              }`}
            >
              <span>Active</span>
              <span className="text-xs bg-white dark:bg-gray-800 text-green-600 dark:text-green-400 px-2 py-1 rounded-full">
                {activeApis}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("inactive")}
              className={`px-4 py-2 text-xs rounded-lg flex items-center gap-2 transition-colors ${
                activeTab === "inactive"
                  ? "bg-red-600 text-white"
                  : "bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
              }`}
            >
              <span>Inactive</span>
              <span className="text-xs bg-white  dark:bg-gray-800 text-red-600 dark:text-red-400 px-2 py-1 rounded-full">
                {apis.length - activeApis}
              </span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search APIs..."
                className="pl-10 w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode("grid")}
                className={`px-3 py-2 ${
                  viewMode === "grid"
                    ? "bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400"
                    : ""
                }`}
              >
                Grid
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`px-3 py-2 ${
                  viewMode === "list"
                    ? "bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400"
                    : ""
                }`}
              >
                List
              </button>
            </div>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedApis.length > 0 && (
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-blue-800 dark:text-blue-200 font-medium">
                {selectedApis.length} API{selectedApis.length !== 1 ? "s" : ""}{" "}
                selected
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={bulkEnable}
                className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm"
              >
                <FiToggleRight size={14} />
                Enable
              </button>
              <button
                onClick={bulkDisable}
                className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
              >
                <FiToggleLeft size={14} />
                Disable
              </button>
              <button
                onClick={bulkDelete}
                className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
              >
                <FiTrash2 size={14} />
                Delete
              </button>
            </div>
          </div>
        )}

        {/* APIs Display */}
        {isLoading ? (
          <div className="p-8 flex justify-center items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredApis.map((api) => (
              <ApiCard
                key={api._id}
                api={api}
                selectedApis={selectedApis}
                setSelectedApis={setSelectedApis}
                startEditing={startEditing}
                toggleApiStatus={toggleApiStatus}
                copyToClipboard={copyToClipboard}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      <input
                        type="checkbox"
                        checked={
                          selectedApis.length === filteredApis.length &&
                          filteredApis.length > 0
                        }
                        onChange={(e) => toggleAllSelected(e.target.checked)}
                        className="rounded text-blue-600 focus:ring-blue-500"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Name
                    </th>

                    <th className="px-6 col-span-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/3">
                      Key
                    </th>
                    <th className="px-6  py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-1/3">
                      Last Updated
                    </th>

                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredApis.length > 0 ? (
                    filteredApis.map((api) => (
                      <tr
                        key={api._id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <input
                            type="checkbox"
                            checked={selectedApis.includes(api._id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedApis([...selectedApis, api._id]);
                              } else {
                                setSelectedApis(
                                  selectedApis.filter((id) => id !== api._id)
                                );
                              }
                            }}
                            className="rounded text-blue-600 focus:ring-blue-500"
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                              <span className="text-blue-600 dark:text-blue-400 font-medium">
                                {api.name.charAt(0)}
                              </span>
                            </div>
                            <div className="ml-4">
                              <div className="font-medium">{api.name}</div>
                              <div className="text-sm truncate max-w-[300px] text-gray-500 dark:text-gray-400">
                                {api.description}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {api.showKey ? (
                              <span className="font-mono text-sm overflow-x-scroll max-w-[300px]">
                                {api.apiKey}
                              </span>
                            ) : (
                              <span className="font-mono text-sm text-gray-500 dark:text-gray-400">
                                {`${api.apiKey.substring(
                                  0,
                                  10
                                )}...${api.apiKey.substring(
                                  api.apiKey.length - 3
                                )}`}
                              </span>
                            )}
                            <button
                              onClick={() => toggleShowKey(api._id)}
                              className="ml-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                              title={
                                api.showKey
                                  ? "Hide API Key"
                                  : "Show Full API Key"
                              }
                            >
                              {api.showKey ? (
                                <FiEyeOff size={16} />
                              ) : (
                                <FiEye size={16} />
                              )}
                            </button>
                            <button
                              onClick={() => copyToClipboard(api.apiKey)}
                              className="ml-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                              title="Copy to clipboard"
                            >
                              <FiCopy size={16} />
                            </button>
                          </div>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex text-gray-500 text-sm`}
                          >
{new Date(api.lastUpdated).toLocaleDateString('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric'
})}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              api.enabled
                                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                            }`}
                          >
                            {api.enabled ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => startEditing(api)}
                              className="text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 p-2 rounded-md"
                              title="Edit API"
                            >
                              <FiEdit size={18} />
                            </button>
                            <button
                              onClick={() => deleteApi(api._id)}
                              className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 p-2 rounded-md"
                              title="Delete API"
                            >
                              <FiTrash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="8"
                        className="px-6 py-4 text-center text-gray-500 dark:text-gray-400"
                      >
                        No APIs found matching your criteria
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Add New API Modal */}
        {isAdding && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-2xl max-w-2xl w-full transform transition-all duration-300 animate-scale-in">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Create New API</h2>
                <button
                  onClick={() => setIsAdding(false)}
                  className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    API Name*
                  </label>
                  <input
                    type="text"
                    className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newApi.name}
                    onChange={(e) =>
                      setNewApi({ ...newApi, name: e.target.value })
                    }
                    placeholder="e.g. Payment Gateway API"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Environment*
                  </label>
                  <select
                    className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newApi.environment}
                    onChange={(e) => {
                      const env = e.target.value;
                      const prefix =
                        env === "production" ? "sk_live_" : "sk_test_";
                      setNewApi({ ...newApi, environment: env });
                    }}
                  >
                    <option value="production">Production</option>
                    <option value="staging">Staging</option>
                  </select>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">
                  Description
                </label>
                <textarea
                  className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={newApi.description}
                  onChange={(e) =>
                    setNewApi({ ...newApi, description: e.target.value })
                  }
                  rows="3"
                  placeholder="Brief description of what this API does..."
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">
                  API Key*
                </label>
                <div className="flex items-center">
                  <input
                    type="text"
                    value={newApi.apiKey}
                    onChange={(e) =>
                      setNewApi({ ...newApi, apiKey: e.target.value })
                    }
                    className="flex-1 p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none font-mono"
                  />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {newApi.environment === "production"
                    ? "Production keys have live access"
                    : "Staging keys have test access"}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Status
                  </label>
                  <div className="flex items-center">
                    <button
                      onClick={() =>
                        setNewApi({ ...newApi, enabled: !newApi.enabled })
                      }
                      className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                        newApi.enabled
                          ? "bg-green-600"
                          : "bg-gray-200 dark:bg-gray-700"
                      }`}
                    >
                      <span
                        className={`inline-block w-4 h-4 transform transition-transform rounded-full bg-white ${
                          newApi.enabled ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                    <span className="ml-2">
                      {newApi.enabled ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddApi}
                  disabled={!newApi.name || !newApi.apiKey === 0}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                    !newApi.name || !newApi.apiKey === 0
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                >
                  <FiPlus />
                  Create API
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {editingApi && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-2xl max-w-2xl w-full transform transition-all duration-300 animate-scale-in">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">{editingApi.name}</h2>
                <button
                  onClick={() => setEditingApi(null)}
                  className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    API Name*
                  </label>
                  <input
                    type="text"
                    className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={editingApi.name}
                    onChange={(e) =>
                      setEditingApi({ ...editingApi, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Environment
                  </label>
                  <div className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        editingApi.environment === "production"
                          ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                          : "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
                      }`}
                    >
                      {editingApi.environment}
                    </span>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Environment cannot be changed after creation
                    </p>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">
                  Description
                </label>
                <textarea
                  className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editingApi.description}
                  onChange={(e) =>
                    setEditingApi({
                      ...editingApi,
                      description: e.target.value,
                    })
                  }
                  rows="3"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">
                  API Key
                </label>
                <div className="flex items-center">
                  <input
                    type={editingApi.showKey ? "text" : "password"}
                    className="flex-1 p-2 border rounded-l-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none font-mono"
                    value={editingApi.apiKey}
                    onChange={(e) =>
                      setEditingApi({
                        ...editingApi,
                        apiKey: e.target.value,
                      })
                    }
                  />
                  <button
                    onClick={() =>
                      setEditingApi({
                        ...editingApi,
                        showKey: !editingApi.showKey,
                      })
                    }
                    className="bg-gray-200 dark:bg-gray-700 p-2 border-l-0 border-r-0 border-t border-b border-gray-300 dark:border-gray-600"
                    title={editingApi.showKey ? "Hide key" : "Show key"}
                  >
                    {editingApi.showKey ? <FiEyeOff /> : <FiEye />}
                  </button>
                  <button
                    onClick={() => copyToClipboard(editingApi.apiKey)}
                    className="bg-gray-200 dark:bg-gray-700 p-2 rounded-r-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    title="Copy to clipboard"
                  >
                    <FiCopy />
                  </button>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Status</label>
                <div className="flex items-center">
                  <button
                    onClick={() =>
                      setEditingApi({
                        ...editingApi,
                        enabled: !editingApi.enabled,
                      })
                    }
                    className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                      editingApi.enabled
                        ? "bg-green-600"
                        : "bg-gray-200 dark:bg-gray-700"
                    }`}
                  >
                    <span
                      className={`inline-block w-4 h-4 transform transition-transform rounded-full bg-white ${
                        editingApi.enabled ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                  <span className="ml-2">
                    {editingApi.enabled ? "Enabled" : "Disabled"}
                  </span>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => setEditingApi(null)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={saveEdit}
                  disabled={!editingApi.name}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                    !editingApi.name
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApiKeyManagementPanel;
