import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  FolderGit2,
  Loader2,
  CheckCircle,
  AlertCircle,
  Lock,
  Globe,
  ExternalLink,
} from "lucide-react";
import axios from "axios";
import { FaGithub } from "react-icons/fa6";

export default function GitHubPanel({ sessionId }) {
  const { token } = useSelector((state) => state.auth);
  const apiURL = import.meta.env.VITE_BASE_URL;

  const [isLoadingProject, setIsLoadingProject] = useState(false);
  const [projectTitle, setProjectTitle] = useState("");
  const [error, setError] = useState(null);

  const [githubConnected, setGithubConnected] = useState(false);
  const [githubUsername, setGithubUsername] = useState(null);
  const [githubRepos, setGithubRepos] = useState([]);
  const [loadingRepos, setLoadingRepos] = useState(false);

  const [isExporting, setIsExporting] = useState(false);
  const [exportComplete, setExportComplete] = useState(false);
  const [repoUrl, setRepoUrl] = useState(null);

  const [repoFormData, setRepoFormData] = useState({
    useExisting: false,
    existingRepo: "",
    repoName: "",
    repoDescription: "",
    isPrivate: false,
  });

  useEffect(() => {
    const fetchProject = async () => {
      try {
        setIsLoadingProject(true);
        const response = await axios.get(`${apiURL}/api/projectDetails/${sessionId}`);
        setProjectTitle(response.data.project?.projectTitle || "");
        setError(null);
      } catch (err) {
        console.error("Error fetching project:", err);
        setError("Failed to load project details");
      } finally {
        setIsLoadingProject(false);
      }
    };

    fetchProject();
  }, [apiURL, sessionId]);

  useEffect(() => {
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
      } catch (err) {
        console.error("Error checking GitHub status:", err);
        setGithubConnected(false);
      }
    };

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
      } catch (err) {
        console.error("Error fetching repositories:", err);
        if (err.response?.status === 401) {
          setGithubConnected(false);
        }
      } finally {
        setLoadingRepos(false);
      }
    };

    checkGithubStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiURL, token]);

  const handleGithubLogin = () => {
    window.location.href = `${apiURL}/auth/github`;
  };

  const exportToGithub = async () => {
    if (!token) {
      setError("Please log in to export to GitHub");
      return;
    }

    if (!githubConnected) {
      handleGithubLogin();
      return;
    }

    if (!repoFormData.useExisting && !repoFormData.repoName.trim()) {
      setError("Please enter a repository name");
      return;
    }

    if (repoFormData.useExisting && !repoFormData.existingRepo) {
      setError("Please select a repository");
      return;
    }

    try {
      setIsExporting(true);
      setError(null);

      const payload = {
        repoName: repoFormData.useExisting ? undefined : repoFormData.repoName,
        repoDescription: repoFormData.repoDescription,
        isPrivate: repoFormData.isPrivate,
        existingRepo: repoFormData.useExisting ? repoFormData.existingRepo : undefined,
        commitMessage: `Export ${projectTitle || "project"} from Devplex`,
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
        setRepoUrl(response.data.repository?.url || null);
      }
    } catch (err) {
      console.error("Export to GitHub failed:", err);
      setError(err.response?.data?.details || err.response?.data?.error || "Failed to export to GitHub");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="w-full h-full bg-zinc-900/50 relative overflow-hidden flex flex-col p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-white flex items-center gap-2">
          <FaGithub className="text-white" />
          GitHub
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Connect GitHub to export your project. Create a new repository or export to an existing one.
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto scrollbar-custom space-y-6">
        {/* Connection Status */}
        <div className="bg-zinc-800 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center justify-between mb-4">
             <h3 className="text-sm font-medium text-white">Connection Status</h3>
             {githubConnected ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400">
                  <CheckCircle size={12} /> Connected
                  {githubUsername ? ` as ${githubUsername}` : ""}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400">
                  <AlertCircle size={12} /> Setup Required
                </span>
              )}
          </div>
          
          {!token ? (
            <div className="text-center py-4">
               <p className="text-sm text-zinc-400 mb-4">Please log in to use GitHub features</p>
               <a
                href="/login"
                className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white transition-colors inline-block"
              >
                Go to Login
              </a>
            </div>
          ) : !githubConnected ? (
             <div className="text-center py-4">
                <p className="text-sm text-zinc-400 mb-4">Connect your GitHub account to export projects</p>
                <button
                  onClick={handleGithubLogin}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-all shadow-lg shadow-blue-900/20"
                >
                  <FaGithub className="w-4 h-4" />
                  Connect GitHub
                </button>
             </div>
          ) : (
             <div className="flex items-center justify-between">
                <p className="text-sm text-zinc-400">Your GitHub account is connected and ready.</p>
                 <a
                  href="https://github.com/settings/tokens"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
                >
                  Manage Settings <ExternalLink size={12} />
                </a>
             </div>
          )}
        </div>

        {/* Project info */}
        {isLoadingProject ? (
          <div className="flex items-center gap-2 p-3 bg- border border-zinc-800 rounded-xl">
            <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
            <span className="text-xs text-zinc-400">Loading project...</span>
          </div>
        ) : projectTitle ? (
           <div className="flex items-center gap-2 p-3 bg- border border-zinc-800 rounded-xl">
            <FolderGit2 className="w-4 h-4 text-zinc-400" />
            <span className="text-sm text-zinc-200">{projectTitle}</span>
          </div>
        ) : null}

        {/* Repository Form */}
        {githubConnected && token && (
          <div className="space-y-6">
            <div className="space-y-4">
               <div className="flex items-center gap-2 text-sm font-medium text-white">
                 <span className="flex items-center justify-center w-5 h-5 rounded-full bg-blue-600/20 text-xs font-bold text-blue-400">1</span>
                 Repository Source
               </div>
               
               <div className="grid grid-cols-2 gap-3">
                  <label className={`cursor-pointer p-3 rounded-xl border transition-all flex items-center justify-center gap-2 ${!repoFormData.useExisting ? 'bg-blue-600/10 border-blue-600/50 text-blue-400' : 'bg- border-zinc-800 text-zinc-400 hover:bg-zinc-800'}`}>
                    <input
                      type="radio"
                      checked={!repoFormData.useExisting}
                      onChange={() => setRepoFormData({ ...repoFormData, useExisting: false })}
                      className="hidden"
                    />
                    <FolderGit2 className="w-4 h-4" />
                    <span className="text-sm font-medium">New Repo</span>
                  </label>
                  <label className={`cursor-pointer p-3 rounded-xl border transition-all flex items-center justify-center gap-2 ${repoFormData.useExisting ? 'bg-blue-600/10 border-blue-600/50 text-blue-400' : 'bg- border-zinc-800 text-zinc-400 hover:bg-zinc-800'}`}>
                    <input
                      type="radio"
                      checked={repoFormData.useExisting}
                      onChange={() => setRepoFormData({ ...repoFormData, useExisting: true })}
                      className="hidden"
                    />
                    <FolderGit2 className="w-4 h-4" />
                    <span className="text-sm font-medium">Existing</span>
                  </label>
               </div>
            </div>

            {repoFormData.useExisting ? (
               <div className="space-y-2">
                 <label className="flex items-center gap-2 text-sm font-medium text-white">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-blue-600/20 text-xs font-bold text-blue-400">2</span>
                    Select Repository
                 </label>
                 {loadingRepos ? (
                    <div className="flex items-center gap-2 p-3 bg- border border-zinc-800 rounded-xl">
                      <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
                      <span className="text-xs text-zinc-400">Loading repositories...</span>
                    </div>
                 ) : (
                    <select
                      value={repoFormData.existingRepo}
                      onChange={(e) => setRepoFormData({ ...repoFormData, existingRepo: e.target.value })}
                      className="w-full bg-zinc-900 text-zinc-200 border border-zinc-700 rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm transition-all"
                    >
                      <option value="" className="bg-zinc-900">Select a repository</option>
                      {githubRepos.map((repo) => (
                        <option key={repo.id} value={repo.fullName} className="bg-zinc-900">
                          {repo.fullName}
                        </option>
                      ))}
                    </select>
                 )}
               </div>
            ) : (
               <>
                 <div className="space-y-2">
                   <label className="flex items-center gap-2 text-sm font-medium text-white">
                      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-blue-600/20 text-xs font-bold text-blue-400">2</span>
                      Repository Name <span className="text-red-500">*</span>
                   </label>
                   <input
                      type="text"
                      value={repoFormData.repoName}
                      onChange={(e) => setRepoFormData({ ...repoFormData, repoName: e.target.value })}
                      placeholder="my-awesome-project"
                      className="w-full bg-zinc-900 text-zinc-200 border border-zinc-700 rounded-lg px-4 py-2.5 placeholder-zinc-600 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm transition-all"
                   />
                 </div>
                 
                 <div className="space-y-2">
                   <label className="flex items-center gap-2 text-sm font-medium text-white">
                      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-blue-600/20 text-xs font-bold text-blue-400">3</span>
                      Description (optional)
                   </label>
                   <input
                      type="text"
                      value={repoFormData.repoDescription}
                      onChange={(e) => setRepoFormData({ ...repoFormData, repoDescription: e.target.value })}
                      placeholder="Project description"
                      className="w-full bg-zinc-900 text-zinc-200 border border-zinc-700 rounded-lg px-4 py-2.5 placeholder-zinc-600 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-sm transition-all"
                   />
                 </div>

                 <label className="flex items-center gap-2 cursor-pointer p-3 bg- hover:bg-zinc-800 rounded-xl border border-zinc-800 transition-colors">
                    <input
                      type="checkbox"
                      checked={repoFormData.isPrivate}
                      onChange={(e) => setRepoFormData({ ...repoFormData, isPrivate: e.target.checked })}
                      className="w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-blue-600 focus:ring-blue-600 focus:ring-offset-zinc-900"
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

            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs">
                <AlertCircle size={14} />
                {error}
              </div>
            )}

            {/* Export Button */}
            <div className="flex justify-end pt-2">
              <button
                onClick={exportToGithub}
                disabled={isExporting}
                className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                  isExporting 
                    ? "bg-zinc-800 text-zinc-500 cursor-not-allowed" 
                    : "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-900/20"
                }`}
              >
                {isExporting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Exporting...</span>
                  </>
                ) : (
                  <>
                    <FaGithub className="w-4 h-4" />
                    <span>Export to GitHub</span>
                  </>
                )}
              </button>
            </div>

            {exportComplete && (
              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
                 <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <span className="text-sm font-medium text-green-400">Export Successful!</span>
                 </div>
                 {repoUrl && (
                    <a 
                      href={repoUrl}
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs text-blue-400 hover:text-blue-300 hover:underline flex items-center gap-1"
                    >
                      View Repository <ExternalLink size={12} />
                    </a>
                 )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
