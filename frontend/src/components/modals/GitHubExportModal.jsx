import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { X, Github, Loader2, CheckCircle, FolderGit2, Lock, Globe } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";

const GitHubExportModal = ({ isOpen, onClose, sessionId }) => {
  const [projectData, setProjectData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [githubConnected, setGithubConnected] = useState(false);
  const [githubUsername, setGithubUsername] = useState(null);
  const [githubRepos, setGithubRepos] = useState([]);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [isExportingToGithub, setIsExportingToGithub] = useState(false);
  const [exportComplete, setExportComplete] = useState(false);
  const [repoUrl, setRepoUrl] = useState(null);
  const [repoFormData, setRepoFormData] = useState({
    useExisting: false,
    existingRepo: "",
    repoName: "",
    repoDescription: "",
    isPrivate: false,
  });
  const { token } = useSelector((state) => state.auth);
  const apiURL = import.meta.env.VITE_BASE_URL;

  const fetchProject = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(
        `${apiURL}/api/projectDetails/${sessionId}`
      );
      setProjectData(response.data.project);
      setError(null);
    } catch (err) {
      console.error("Error fetching project:", err);
      setError("Failed to load project details");
      setProjectData(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Check GitHub connection status
  const checkGithubStatus = async () => {
    if (!token) return;
    
    try {
      const response = await axios.get(`${apiURL}/auth/github/status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setGithubConnected(response.data.isConnected);
      setGithubUsername(response.data.githubUsername);
      
      if (response.data.isConnected) {
        fetchGithubRepos();
      }
    } catch (error) {
      console.error("Error checking GitHub status:", error);
      setGithubConnected(false);
    }
  };

  // Fetch GitHub repositories
  const fetchGithubRepos = async () => {
    if (!token) return;
    
    try {
      setLoadingRepos(true);
      const response = await axios.get(`${apiURL}/api/export/github/repos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (response.data.success) {
        setGithubRepos(response.data.repos);
      }
    } catch (error) {
      console.error("Error fetching repositories:", error);
      if (error.response?.status === 401) {
        setGithubConnected(false);
      }
    } finally {
      setLoadingRepos(false);
    }
  };

  // Handle GitHub OAuth login
  const handleGithubLogin = () => {
    window.location.href = `${apiURL}/auth/github`;
  };

  // Export to GitHub
  const exportToGithub = async () => {
    if (!token) {
      toast.error("Please log in to export to GitHub");
      return;
    }

    if (!githubConnected) {
      handleGithubLogin();
      return;
    }

    if (!repoFormData.useExisting && !repoFormData.repoName.trim()) {
      toast.error("Please enter a repository name");
      return;
    }

    if (repoFormData.useExisting && !repoFormData.existingRepo) {
      toast.error("Please select a repository");
      return;
    }

    try {
      setIsExportingToGithub(true);
      setError(null);

      const payload = {
        repoName: repoFormData.useExisting ? undefined : repoFormData.repoName,
        repoDescription: repoFormData.repoDescription,
        isPrivate: repoFormData.isPrivate,
        existingRepo: repoFormData.useExisting ? repoFormData.existingRepo : undefined,
        commitMessage: `Export ${projectData?.projectTitle || "project"} from Devplex`,
      };

      const response = await axios.post(
        `${apiURL}/api/export/github/export/${sessionId}`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setExportComplete(true);
        setRepoUrl(response.data.repository.url);
        toast.success("Project exported to GitHub successfully!");
        
        setTimeout(() => {
          onClose();
          setExportComplete(false);
          setRepoUrl(null);
          setRepoFormData({
            useExisting: false,
            existingRepo: "",
            repoName: "",
            repoDescription: "",
            isPrivate: false,
          });
        }, 3000);
      }
    } catch (error) {
      console.error("Export to GitHub failed:", error);
      toast.error(error.response?.data?.details || "Failed to export to GitHub");
      setError(error.response?.data?.error || "Export failed");
    } finally {
      setIsExportingToGithub(false);
    }
  };

  useEffect(() => {
    if (isOpen && sessionId) {
      fetchProject();
      if (token) {
        checkGithubStatus();
      }
    }
  }, [isOpen, sessionId, token]);

  const navigate = useNavigate();
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ type: "spring", damping: 20, stiffness: 300 }}
          className="relative bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden w-full max-w-lg"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative p-6 border-b border-zinc-800 bg-gradient-to-r from-zinc-900 to-black">
            <button
              onClick={onClose}
              className="absolute top-5 right-5 text-zinc-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-zinc-800"
              disabled={isExportingToGithub}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-zinc-800 rounded-lg">
                <Github className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white">Export to GitHub</h3>
                <p className="text-sm text-zinc-400">
                  {projectData?.projectTitle || "Export your project"}
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 max-h-[70vh] overflow-y-auto">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-8 h-8 text-zinc-400 animate-spin mb-3" />
                <p className="text-zinc-400">Loading project details...</p>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-red-400 mb-3">{error}</p>
                <button
                  onClick={fetchProject}
                  className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-sm"
                >
                  Retry
                </button>
              </div>
            ) : exportComplete ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center justify-center py-12"
              >
                <CheckCircle className="w-16 h-16 text-green-500 mb-4" />
                <p className="text-white font-semibold text-lg mb-2">Exported to GitHub!</p>
                {repoUrl && (
                  <a
                    href={repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-zinc-400 hover:text-white text-sm underline"
                  >
                    View Repository
                  </a>
                )}
              </motion.div>
            ) : !token ? (
              <div className="text-center py-8">
                <Github className="w-12 h-12 mx-auto mb-4 text-zinc-600" />
                <p className="text-zinc-400 mb-4">Please log in to export to GitHub</p>
                <button
                  onClick={() => navigate("/login")}
                  className="px-4 py-2 bg-white hover:bg-zinc-100 text-black rounded-lg font-medium"
                >
                  Go to Login
                </button>
              </div>
            ) : !githubConnected ? (
              <div className="text-center py-8">
                <Github className="w-12 h-12 mx-auto mb-4 text-zinc-600" />
                <p className="text-zinc-400 mb-4">
                  Connect your GitHub account to export projects
                </p>
                <button
                  onClick={handleGithubLogin}
                  className="px-6 py-3 bg-white hover:bg-zinc-100 text-black rounded-lg font-medium flex items-center gap-2 mx-auto transition-colors"
                >
                  <Github className="w-5 h-5" />
                  Connect GitHub
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {/* GitHub Connection Status */}
                <div className="flex items-center gap-2 p-3 bg-zinc-800/50 rounded-lg border border-zinc-700">
                  <Github className="w-4 h-4 text-white" />
                  <span className="text-sm text-zinc-300">
                    Connected as <strong className="text-white">{githubUsername}</strong>
                  </span>
                </div>

                {/* Repository Selection */}
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <label className="flex-1 flex items-center gap-2 cursor-pointer p-3 bg-zinc-800/50 hover:bg-zinc-800 rounded-lg border border-zinc-700 transition-colors">
                      <input
                        type="radio"
                        checked={!repoFormData.useExisting}
                        onChange={() =>
                          setRepoFormData({ ...repoFormData, useExisting: false })
                        }
                        className="w-4 h-4 text-white"
                      />
                      <FolderGit2 className="w-4 h-4 text-zinc-400" />
                      <span className="text-sm text-zinc-300">New Repository</span>
                    </label>
                    <label className="flex-1 flex items-center gap-2 cursor-pointer p-3 bg-zinc-800/50 hover:bg-zinc-800 rounded-lg border border-zinc-700 transition-colors">
                      <input
                        type="radio"
                        checked={repoFormData.useExisting}
                        onChange={() =>
                          setRepoFormData({ ...repoFormData, useExisting: true })
                        }
                        className="w-4 h-4 text-white"
                      />
                      <FolderGit2 className="w-4 h-4 text-zinc-400" />
                      <span className="text-sm text-zinc-300">Existing</span>
                    </label>
                  </div>

                  {repoFormData.useExisting ? (
                    <div>
                      <label className="block text-sm font-medium text-zinc-300 mb-2">
                        Select Repository
                      </label>
                      {loadingRepos ? (
                        <div className="flex items-center gap-2 p-3 bg-zinc-800/50 rounded-lg">
                          <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
                          <span className="text-sm text-zinc-400">Loading repositories...</span>
                        </div>
                      ) : (
                        <select
                          value={repoFormData.existingRepo}
                          onChange={(e) =>
                            setRepoFormData({
                              ...repoFormData,
                              existingRepo: e.target.value,
                            })
                          }
                          className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-zinc-600"
                        >
                          <option value="" className="bg-zinc-800">Select a repository</option>
                          {githubRepos.map((repo) => (
                            <option key={repo.id} value={repo.fullName} className="bg-zinc-800">
                              {repo.fullName}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  ) : (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-zinc-300 mb-2">
                          Repository Name <span className="text-red-400">*</span>
                        </label>
                        <input
                          type="text"
                          value={repoFormData.repoName}
                          onChange={(e) =>
                            setRepoFormData({
                              ...repoFormData,
                              repoName: e.target.value,
                            })
                          }
                          placeholder="my-awesome-project"
                          className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 text-sm focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-zinc-600"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-zinc-300 mb-2">
                          Description (optional)
                        </label>
                        <input
                          type="text"
                          value={repoFormData.repoDescription}
                          onChange={(e) =>
                            setRepoFormData({
                              ...repoFormData,
                              repoDescription: e.target.value,
                            })
                          }
                          placeholder="Project description"
                          className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 text-sm focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-zinc-600"
                        />
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer p-3 bg-zinc-800/50 hover:bg-zinc-800 rounded-lg border border-zinc-700 transition-colors">
                        <input
                          type="checkbox"
                          checked={repoFormData.isPrivate}
                          onChange={(e) =>
                            setRepoFormData({
                              ...repoFormData,
                              isPrivate: e.target.checked,
                            })
                          }
                          className="w-4 h-4 text-white"
                        />
                        {repoFormData.isPrivate ? (
                          <Lock className="w-4 h-4 text-zinc-400" />
                        ) : (
                          <Globe className="w-4 h-4 text-zinc-400" />
                        )}
                        <span className="text-sm text-zinc-300">Make this repository private</span>
                      </label>
                    </>
                  )}
                </div>

                {/* Error Message */}
                {error && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <p className="text-sm text-red-400">{error}</p>
                  </div>
                )}

                {/* Export Button */}
                <button
                  onClick={exportToGithub}
                  disabled={isExportingToGithub}
                  className="w-full py-3 px-4 rounded-lg bg-white hover:bg-zinc-100 text-black font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isExportingToGithub ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Exporting to GitHub...</span>
                    </>
                  ) : (
                    <>
                      <Github className="w-5 h-5" />
                      <span>Export to GitHub</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default GitHubExportModal;

