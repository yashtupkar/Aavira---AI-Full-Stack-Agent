import axios from "axios";
import React, { useState, useEffect } from "react";
import {
  Eye,
  EyeOff,
  Edit,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Plus,
  Search,
  RefreshCw,
  Copy,
  Filter,
  Download,
  Upload,
  Key,
  Activity,
  Settings,
  BarChart2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Server,
  Globe,
  Shield,
  Grid,
  List
} from "lucide-react";
import { toast } from "react-hot-toast";
import AdminPageLayout from "../../components/AdminComponents/AdminPageLayout";
import StatCard from "../../components/AdminComponents/StatCard";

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
      className={`bg-white dark:bg-zinc-900 rounded-xl shadow-sm border transition-all hover:shadow-md ${
        api.enabled
          ? "border-gray-200 dark:border-zinc-800"
          : "border-gray-100 dark:border-zinc-800 opacity-80"
      }`}
    >
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex-shrink-0 h-10 w-10 rounded-lg flex items-center justify-center ${
                api.enabled
                  ? "bg-indigo-50 dark:bg-indigo-500/10"
                  : "bg-gray-100 dark:bg-zinc-800"
              }`}
            >
              <span
                className={`font-medium ${
                  api.enabled
                    ? "text-indigo-600 dark:text-indigo-400"
                    : "text-gray-500 dark:text-gray-400"
                }`}
              >
                {api.name.charAt(0)}
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">{api.name}</h3>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  api.environment === "production"
                    ? "bg-green-100 text-green-800 dark:bg-green-500/10 dark:text-green-400"
                    : "bg-purple-100 text-purple-800 dark:bg-purple-500/10 dark:text-purple-400"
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
              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
          </div>
        </div>
        <div className="flex mb-4 items-center bg-gray-50 dark:bg-zinc-800/50 p-2 rounded-lg border border-gray-100 dark:border-zinc-800">
          {showCurrentKey ? (
            <span className="font-mono text-xs overflow-x-auto max-w-[200px] text-gray-600 dark:text-gray-300">
              {api.apiKey}
            </span>
          ) : (
            <span className="font-mono text-xs text-gray-500 dark:text-gray-400">
              {`${api.apiKey.substring(0, 10)}...${api.apiKey.substring(
                api.apiKey.length - 3
              )}`}
            </span>
          )}
          <div className="ml-auto flex gap-1">
             <button
               onClick={() => setShowCurrentKey(!showCurrentKey)}
               className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
               title={showCurrentKey ? "Hide API Key" : "Show Full API Key"}
             >
               {showCurrentKey ? <EyeOff size={14} /> : <Eye size={14} />}
             </button>
             <button
               onClick={() => copyToClipboard(api.apiKey)}
               className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
               title="Copy to clipboard"
             >
               <Copy size={14} />
             </button>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 dark:border-zinc-800 pt-3">
          <div className="flex items-center gap-1.5">
            <span
              className={`inline-block w-2 h-2 rounded-full ${
                api.enabled ? "bg-green-500" : "bg-red-500"
              }`}
            ></span>
            <span className="text-xs text-gray-600 dark:text-gray-400">
              {api.enabled ? "Active" : "Inactive"}
            </span>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => startEditing(api)}
              className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-lg transition-colors"
              title="Edit"
            >
              <Edit size={16} />
            </button>
            <button
              onClick={() => toggleApiStatus(api._id)}
              className={`p-1.5 rounded-lg transition-colors ${
                api.enabled
                  ? "text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10"
                  : "text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-500/10"
              }`}
              title={api.enabled ? "Disable" : "Enable"}
            >
              {api.enabled ? (
                <ToggleRight size={16} />
              ) : (
                <ToggleLeft size={16} />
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
    <AdminPageLayout
      title="API Keys"
      subtitle="Manage and monitor all your APIs in one place"
      actions={
        <button
          onClick={() => {
            setIsAdding(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors shadow-sm text-sm font-medium"
        >
          <Plus size={18} />
          <span>New API</span>
        </button>
      }
    >
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
         <StatCard
            title="Total APIs"
            value={totalApis}
            icon={<Key size={24} />}
            iconClassName="text-blue-600 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-400"
         />
         <StatCard
            title="Active APIs"
            value={activeApis}
            icon={<Activity size={24} />}
            iconClassName="text-green-600 bg-green-50 dark:bg-green-500/10 dark:text-green-400"
         />
         <StatCard
            title="Total Usage"
            value={totalUsage.toLocaleString()}
            icon={<BarChart2 size={24} />}
            iconClassName="text-purple-600 bg-purple-50 dark:bg-purple-500/10 dark:text-purple-400"
         />
         <StatCard
            title="Production APIs"
            value={productionApis}
            icon={<Server size={24} />}
            iconClassName="text-yellow-600 bg-yellow-50 dark:bg-yellow-500/10 dark:text-yellow-400"
         />
      </div>

      {/* Controls */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 shadow-sm mt-6 overflow-hidden">
         <div className="p-6 border-b border-gray-200 dark:border-zinc-800 flex flex-col lg:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-md">
               <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={20}
               />
               <input
                  type="text"
                  placeholder="Search APIs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
               />
            </div>

            <div className="flex flex-wrap gap-2">
               <div className="flex bg-gray-100 dark:bg-zinc-800 rounded-lg p-1">
                  <button
                     onClick={() => setActiveTab("all")}
                     className={`px-3 py-1 rounded-md text-sm transition-all ${
                        activeTab === "all"
                           ? "bg-white dark:bg-zinc-700 shadow-sm text-gray-900 dark:text-white"
                           : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                     }`}
                  >
                     All
                  </button>
                  <button
                     onClick={() => setActiveTab("active")}
                     className={`px-3 py-1 rounded-md text-sm transition-all ${
                        activeTab === "active"
                           ? "bg-white dark:bg-zinc-700 shadow-sm text-gray-900 dark:text-white"
                           : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                     }`}
                  >
                     Active
                  </button>
                  <button
                     onClick={() => setActiveTab("inactive")}
                     className={`px-3 py-1 rounded-md text-sm transition-all ${
                        activeTab === "inactive"
                           ? "bg-white dark:bg-zinc-700 shadow-sm text-gray-900 dark:text-white"
                           : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                     }`}
                  >
                     Inactive
                  </button>
               </div>

               <div className="flex bg-gray-100 dark:bg-zinc-800 rounded-lg p-1">
                  <button
                     onClick={() => setViewMode("grid")}
                     className={`p-1.5 rounded-md transition-all ${
                        viewMode === "grid"
                           ? "bg-white dark:bg-zinc-700 shadow-sm text-gray-900 dark:text-white"
                           : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                     }`}
                  >
                     <Grid size={16} />
                  </button>
                  <button
                     onClick={() => setViewMode("list")}
                     className={`p-1.5 rounded-md transition-all ${
                        viewMode === "list"
                           ? "bg-white dark:bg-zinc-700 shadow-sm text-gray-900 dark:text-white"
                           : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                     }`}
                  >
                     <List size={16} />
                  </button>
               </div>
            </div>
         </div>

         {/* Bulk Actions */}
         {selectedApis.length > 0 && (
            <div className="px-6 py-3 bg-indigo-50 dark:bg-indigo-500/10 border-b border-indigo-100 dark:border-indigo-500/20 flex items-center justify-between">
               <span className="text-sm text-indigo-700 dark:text-indigo-300 font-medium">
                  {selectedApis.length} selected
               </span>
               <div className="flex gap-2">
                  <button
                     onClick={bulkEnable}
                     className="px-3 py-1.5 bg-white dark:bg-zinc-800 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 rounded-lg text-xs font-medium hover:bg-indigo-50 dark:hover:bg-indigo-500/20 transition-colors"
                  >
                     Enable
                  </button>
                  <button
                     onClick={bulkDisable}
                     className="px-3 py-1.5 bg-white dark:bg-zinc-800 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 rounded-lg text-xs font-medium hover:bg-indigo-50 dark:hover:bg-indigo-500/20 transition-colors"
                  >
                     Disable
                  </button>
                  <button
                     onClick={bulkDelete}
                     className="px-3 py-1.5 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-400 rounded-lg text-xs font-medium hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors"
                  >
                     Delete
                  </button>
               </div>
            </div>
         )}

         {/* Content */}
         <div className="p-6">
            {isLoading ? (
               <div className="flex justify-center items-center py-12">
                  <RefreshCw className="animate-spin text-indigo-500" size={24} />
               </div>
            ) : viewMode === "grid" ? (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
               <div className="overflow-x-auto">
                  <table className="w-full">
                     <thead className="bg-gray-50 dark:bg-zinc-800/50 rounded-lg">
                        <tr>
                           <th className="px-4 py-3 text-left">
                              <input
                                 type="checkbox"
                                 checked={selectedApis.length === filteredApis.length && filteredApis.length > 0}
                                 onChange={(e) => toggleAllSelected(e.target.checked)}
                                 className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                              />
                           </th>
                           <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                           <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Key</th>
                           <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Environment</th>
                           <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Last Updated</th>
                           <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                           <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                        {filteredApis.map((api) => (
                           <tr key={api._id} className="hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors">
                              <td className="px-4 py-4">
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
                                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                 />
                              </td>
                              <td className="px-4 py-4">
                                 <div className="font-medium text-gray-900 dark:text-white">{api.name}</div>
                                 <div className="text-xs text-gray-500 dark:text-gray-400">{api.description}</div>
                              </td>
                              <td className="px-4 py-4">
                                 <div className="flex items-center gap-2">
                                    <span className="font-mono text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-zinc-800 px-2 py-1 rounded">
                                       {api.showKey ? api.apiKey : `${api.apiKey.substring(0, 8)}...`}
                                    </span>
                                    <button onClick={() => toggleShowKey(api._id)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                                       {api.showKey ? <EyeOff size={14} /> : <Eye size={14} />}
                                    </button>
                                 </div>
                              </td>
                              <td className="px-4 py-4">
                                 <span className={`text-xs px-2 py-0.5 rounded-full ${
                                    api.environment === "production"
                                       ? "bg-green-100 text-green-800 dark:bg-green-500/10 dark:text-green-400"
                                       : "bg-purple-100 text-purple-800 dark:bg-purple-500/10 dark:text-purple-400"
                                 }`}>
                                    {api.environment}
                                 </span>
                              </td>
                              <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-400">
                                 {new Date(api.lastUpdated).toLocaleDateString()}
                              </td>
                              <td className="px-4 py-4">
                                 <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${
                                    api.enabled 
                                       ? "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400" 
                                       : "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400"
                                 }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${api.enabled ? "bg-green-500" : "bg-red-500"}`}></span>
                                    {api.enabled ? "Active" : "Inactive"}
                                 </span>
                              </td>
                              <td className="px-4 py-4 text-right">
                                 <div className="flex justify-end gap-2">
                                    <button onClick={() => startEditing(api)} className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-lg transition-colors">
                                       <Edit size={16} />
                                    </button>
                                    <button onClick={() => deleteApi(api._id)} className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors">
                                       <Trash2 size={16} />
                                    </button>
                                 </div>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            )}
         </div>
      </div>

      {/* Add/Edit Modal */}
      {(isAdding || editingApi) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-zinc-900 rounded-xl shadow-xl max-w-md w-full overflow-hidden border border-gray-200 dark:border-zinc-800">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-zinc-800 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {isAdding ? "Add New API" : "Edit API"}
              </h3>
              <button
                onClick={() => {
                  setIsAdding(false);
                  setEditingApi(null);
                }}
                className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
              >
                <XCircle size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={isAdding ? newApi.name : editingApi.name}
                  onChange={(e) =>
                    isAdding
                      ? setNewApi({ ...newApi, name: e.target.value })
                      : setEditingApi({ ...editingApi, name: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
                  placeholder="e.g. Payment Service"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  API Key
                </label>
                <div className="flex gap-2">
                   <input
                     type="text"
                     value={isAdding ? newApi.apiKey : editingApi.apiKey}
                     onChange={(e) =>
                       isAdding
                         ? setNewApi({ ...newApi, apiKey: e.target.value })
                         : setEditingApi({ ...editingApi, apiKey: e.target.value })
                     }
                     className="flex-1 px-3 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white font-mono text-sm"
                     placeholder="Enter or generate key"
                   />
                   <button
                     onClick={() => {
                        const randomKey = 'pk_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
                        if (isAdding) {
                           setNewApi({ ...newApi, apiKey: randomKey });
                        } else {
                           setEditingApi({ ...editingApi, apiKey: randomKey });
                        }
                     }}
                     className="px-3 py-2 bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
                     title="Generate Random Key"
                   >
                     <RefreshCw size={18} />
                   </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Environment
                </label>
                <select
                  value={isAdding ? newApi.environment : editingApi.environment}
                  onChange={(e) =>
                    isAdding
                      ? setNewApi({ ...newApi, environment: e.target.value })
                      : setEditingApi({
                          ...editingApi,
                          environment: e.target.value,
                        })
                  }
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
                >
                  <option value="production">Production</option>
                  <option value="development">Development</option>
                  <option value="staging">Staging</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  value={
                    isAdding ? newApi.description : editingApi.description
                  }
                  onChange={(e) =>
                    isAdding
                      ? setNewApi({ ...newApi, description: e.target.value })
                      : setEditingApi({
                          ...editingApi,
                          description: e.target.value,
                        })
                  }
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white h-24 resize-none"
                  placeholder="Optional description..."
                />
              </div>
            </div>
            <div className="px-6 py-4 bg-gray-50 dark:bg-zinc-800/50 border-t border-gray-200 dark:border-zinc-800 flex justify-end gap-3">
              <button
                onClick={() => {
                  setIsAdding(false);
                  setEditingApi(null);
                }}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-lg transition-colors text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={isAdding ? handleAddApi : saveEdit}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors text-sm font-medium"
              >
                {isAdding ? "Create API Key" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminPageLayout>
  );
};

export default ApiKeyManagementPanel;
