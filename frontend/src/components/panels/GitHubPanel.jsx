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
    <div className="w-full h-full m-1 flex flex-col bg-gradient-to-br from-gray-50 to-gray-100 dark:from-[#0a0a0a] dark:to-[#111111] rounded-xl overflow-hidden shadow-lg">
      {/* Header */}
      <div className="relative px-6 py-3 bg-white/80 dark:bg-white/5 backdrop-blur-sm border-b border-gray-200/50 dark:border-white/10">
        <div className="absolute inset-0 bg-zinc-800 "></div>
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-zinc-900 ">
              <FaGithub size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white">
                GitHub
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Repository Export
              </p>
            </div>
          </div>
          {githubConnected ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-green-900/50 border border-green-700 text-green-500 ">
              <CheckCircle size={12} /> Connected
              {githubUsername ? ` as ${githubUsername}` : ""}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-500/25">
              <AlertCircle size={12} /> Setup Required
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-5">
        {/* Intro / Help */}
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border border-blue-200/50 dark:border-blue-800/50 rounded-xl p-4 shadow-sm">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-400/10 dark:bg-blue-400/5 rounded-full blur-3xl"></div>
          <div className="relative space-y-2">
            <div className="flex items-start gap-2">
              <div className="p-1.5 rounded-lg bg-blue-500/10 dark:bg-blue-500/20 mt-0.5">
                <AlertCircle
                  size={14}
                  className="text-blue-600 dark:text-blue-400"
                />
              </div>
              <div className="flex-1">
                <p className="text-[13px] text-blue-900 dark:text-blue-100 leading-relaxed">
                  Connect GitHub to export your project. Create a new repository
                  or export to an existing one.
                </p>
              </div>
            </div>
            <a
              href="https://github.com/settings/tokens"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-blue-700 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-200 transition-colors group"
            >
              Manage GitHub settings{" "}
              <ExternalLink
                size={12}
                className="group-hover:translate-x-0.5 transition-transform"
              />
            </a>
          </div>
        </div>

        {/* Project info */}
        {isLoadingProject ? (
          <div className="flex items-center gap-2 p-3 bg-white dark:bg-zinc-900 border border-gray-200/50 dark:border-white/10 rounded-xl">
            <Loader2 className="w-4 h-4 animate-spin text-zinc-500 dark:text-zinc-400" />
            <span className="text-[12px] text-gray-700 dark:text-zinc-300">
              Loading project...
            </span>
          </div>
        ) : projectTitle ? (
          <div className="flex items-center gap-2 p-3 bg-white dark:bg-zinc-900 border border-gray-200/50 dark:border-white/10 rounded-xl">
            <FolderGit2 className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
            <span className="text-[12px] text-gray-800 dark:text-zinc-200">
              {projectTitle}
            </span>
          </div>
        ) : null}

        {/* Connection/Login */}
        {!token ? (
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200/50 dark:border-white/5 text-center">
            <FaGithub className="w-12 h-12 mx-auto mb-4 text-zinc-600 dark:text-zinc-300" />
            <p className="text-[12px] text-gray-600 dark:text-zinc-400 mb-4">
              Please log in to use GitHub features
            </p>
            <a
              href="/login"
              className="px-3 py-2 text-[12px] font-medium rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-900 dark:text-white transition-colors"
            >
              Go to Login
            </a>
          </div>
        ) : !githubConnected ? (
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-gray-200/50 dark:border-white/5 text-center">
            <FaGithub className="w-12 h-12 mx-auto mb-4 text-zinc-600 dark:text-zinc-300" />
            <p className="text-[12px] text-gray-600 dark:text-zinc-400 mb-4">
              Connect your GitHub account to export projects
            </p>
            <button
              onClick={handleGithubLogin}
              className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg text-[12px] font-medium inline-flex items-center gap-2 mx-auto shadow-lg shadow-blue-500/25"
            >
              <FaGithub className="w-4 h-4" />
              Connect GitHub
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* GitHub Connection Status */}
            <div className="flex items-center gap-2 p-3 bg-white dark:bg-zinc-900 rounded-xl border border-gray-200/50 dark:border-white/10">
              <FaGithub className="w-4 h-4 text-gray-900 dark:text-white" />
              <span className="text-[12px] text-gray-700 dark:text-zinc-300">
                Connected as{" "}
                <strong className="text-gray-900 dark:text-white">
                  {githubUsername}
                </strong>
              </span>
            </div>

            {/* Repository Selection */}
            <div className="space-y-3">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[13px] font-semibold text-gray-800 dark:text-gray-200">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                    1
                  </span>
                  Repository Source
                </label>
                <div className="flex gap-3">
                  <label className="flex-1 flex items-center gap-2 cursor-pointer p-4 bg-white dark:bg-zinc-900 hover:bg-gray-50 dark:hover:bg-zinc-800 rounded-xl border border-gray-200/50 dark:border-white/10 transition-colors">
                    <input
                      type="radio"
                      checked={!repoFormData.useExisting}
                      onChange={() =>
                        setRepoFormData({ ...repoFormData, useExisting: false })
                      }
                      className="w-4 h-4"
                    />
                    <FolderGit2 className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                    <span className="text-[12px] text-gray-700 dark:text-zinc-300">
                      New Repository
                    </span>
                  </label>
                  <label className="flex-1 flex items-center gap-2 cursor-pointer p-4 bg-white dark:bg-zinc-900 hover:bg-gray-50 dark:hover:bg-zinc-800 rounded-xl border border-gray-200/50 dark:border-white/10 transition-colors">
                    <input
                      type="radio"
                      checked={repoFormData.useExisting}
                      onChange={() =>
                        setRepoFormData({ ...repoFormData, useExisting: true })
                      }
                      className="w-4 h-4"
                    />
                    <FolderGit2 className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                    <span className="text-[12px] text-gray-700 dark:text-zinc-300">
                      Existing
                    </span>
                  </label>
                </div>
              </div>

              {repoFormData.useExisting ? (
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[13px] font-semibold text-gray-800 dark:text-gray-200">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                      2
                    </span>
                    Select Repository
                  </label>
                  {loadingRepos ? (
                    <div className="flex items-center gap-2 p-3 bg-white dark:bg-zinc-900 rounded-xl border border-gray-200/50 dark:border-white/10">
                      <Loader2 className="w-4 h-4 animate-spin text-zinc-500 dark:text-zinc-400" />
                      <span className="text-[12px] text-gray-700 dark:text-zinc-300">
                        Loading repositories...
                      </span>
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
                      className="w-full px-4 py-3 text-[13px] border rounded-xl bg-white dark:bg-zinc-900 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 border-gray-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    >
                      <option value="">Select a repository</option>
                      {githubRepos.map((repo) => (
                        <option key={repo.id} value={repo.fullName}>
                          {repo.fullName}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-[13px] font-semibold text-gray-800 dark:text-gray-200">
                      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                        2
                      </span>
                      Repository Name <span className="text-red-500">*</span>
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
                      className={`w-full px-4 py-3 text-[13px] border rounded-xl bg-white dark:bg-zinc-900 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 transition-all border-gray-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500`}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-[13px] font-semibold text-gray-800 dark:text-gray-200">
                      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                        3
                      </span>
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
                      className="w-full px-4 py-3 text-[13px] border rounded-xl bg-white dark:bg-zinc-900 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 border-gray-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer p-4 bg-white dark:bg-zinc-900 hover:bg-gray-50 dark:hover:bg-zinc-800 rounded-xl border border-gray-200/50 dark:border-white/10 transition-colors">
                    <input
                      type="checkbox"
                      checked={repoFormData.isPrivate}
                      onChange={(e) =>
                        setRepoFormData({
                          ...repoFormData,
                          isPrivate: e.target.checked,
                        })
                      }
                      className="w-4 h-4"
                    />
                    {repoFormData.isPrivate ? (
                      <Lock className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                    ) : (
                      <Globe className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                    )}
                    <span className="text-[12px] text-gray-700 dark:text-zinc-300">
                      Make this repository private
                    </span>
                  </label>
                </>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-1.5 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/40 rounded-xl">
                <AlertCircle
                  size={14}
                  className="text-red-600 dark:text-red-400"
                />
                <p className="text-[12px] text-red-700 dark:text-red-400">
                  {error}
                </p>
              </div>
            )}

            {/* Export Button */}
            <div className="flex items-center justify-end">
              <button
                onClick={exportToGithub}
                disabled={isExporting}
                className="px-5 py-2.5 text-[13px] font-medium rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all inline-flex items-center gap-2"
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
              <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 border border-gray-200/50 dark:border-white/5 shadow-sm">
                <div className="flex items-start gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                    <CheckCircle
                      size={18}
                      className="text-green-600 dark:text-green-400"
                    />
                  </div>
                  <div>
                    <h3 className="text-[13px] font-semibold text-gray-900 dark:text-white mb-1">
                      Export Complete
                    </h3>
                    <p className="text-[12px] text-gray-600 dark:text-gray-400">
                      Your project has been exported to GitHub.
                    </p>
                  </div>
                </div>
                {repoUrl && (
                  <a
                    href={repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-blue-700 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-200 transition-colors"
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
