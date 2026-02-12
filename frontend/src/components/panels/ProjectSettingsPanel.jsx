import React, { useState, useEffect } from "react";
import { 
  Settings, 
  X, 
  Trash2, 
  Globe, 
  Lock, 
  ChevronRight, 
  Calendar, 
  Link as LinkIcon, 
  Globe2,
  Loader2,
  Copy,
  Terminal,
  Code2
} from "lucide-react";
import { motion } from "framer-motion";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RiSettings3Fill } from "react-icons/ri";

const ProjectSettingsPanel = ({ sessionId, projectData, onClose, fetchProject, onOpenIntegrations }) => {
  const [projectTitle, setProjectTitle] = useState(projectData?.projectTitle || "");
  const [isRenaming, setIsRenaming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [visibility, setVisibility] = useState(projectData?.visibility || "public");
  const [isUpdatingVisibility, setIsUpdatingVisibility] = useState(false);
  
  const { token } = useSelector((state) => state.auth);
  const apiURL = import.meta.env.VITE_BASE_URL;
  const navigate = useNavigate();

  useEffect(() => {
    if (projectData) {
      setProjectTitle(projectData.projectTitle || "");
      setVisibility(projectData.visibility || "public");
    }
  }, [projectData]);

  const handleRename = async () => {
    if (!projectTitle.trim() || projectTitle === projectData?.projectTitle) return;
    
    setIsRenaming(true);
    try {
      await axios.patch(
        `${apiURL}/api/projects/${sessionId}`,
        { projectTitle: projectTitle.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Project renamed successfully");
      fetchProject();
    } catch (error) {
      console.error("Rename failed:", error);
      toast.error("Failed to rename project");
    } finally {
      setIsRenaming(false);
    }
  };

  const handleVisibilityChange = async (newVisibility) => {
    if (newVisibility === visibility) return;
    
    setIsUpdatingVisibility(true);
    try {
      await axios.patch(
        `${apiURL}/api/projects/${sessionId}/visibility`,
        { visibility: newVisibility },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setVisibility(newVisibility);
      toast.success(`Project visibility set to ${newVisibility}`);
      fetchProject();
    } catch (error) {
      console.error("Visibility update failed:", error);
      toast.error("Failed to update visibility");
    } finally {
      setIsUpdatingVisibility(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this project? This action cannot be undone.")) return;
    
    setIsDeleting(true);
    try {
      await axios.delete(
        `${apiURL}/api/delete-project/${sessionId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Project deleted successfully");
      navigate("/dashboard");
    } catch (error) {
      console.error("Delete failed:", error);
      toast.error("Failed to delete project");
    } finally {
      setIsDeleting(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("Project ID copied to clipboard");
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  return (
    <div className="w-full h-full bg-zinc-900 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-6 ">
       <div className="">
        <h1 className="text-xl font-semibold text-white flex items-center gap-2">
          <RiSettings3Fill className="text-white" />
          Project settings
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
Manage your project configuration and settings        </p>
      </div>
      
        <button
          onClick={onClose}
          className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white rounded-lg transition-colors text-sm"
        >
          <X size={16} />
          Close
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-custom">
        {/* Project Name Section */}
        <section className="space-y-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-zinc-300">Project name</label>
            <p className="text-xs text-zinc-500">The name of your project as it appears in the dashboard</p>
          </div>
          <div className="relative max-w-md flex items-center gap-2">
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              onBlur={handleRename}
              
              className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500/50 transition-colors"
              placeholder="Enter project name"
            />
            {isRenaming && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <Loader2 size={16} className="animate-spin text-zinc-500" />
              </div>
            )}
            <button onClick={handleRename} className=" py-1.5 cursor-pointer px-4 rounded-lg bg-white text-black">Update</button>
          </div>
        </section>

        {/* Project Meta Info */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 py-8 border-y border-zinc-800/30">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-zinc-400">
              <Calendar size={18} />
              <span className="text-sm font-medium">Created on</span>
            </div>
            <span className="text-sm text-zinc-200 block bg-zinc-900/50 border border-zinc-800 rounded-lg px-4 py-2 w-fit">
              {formatDate(projectData?.createdAt)}
            </span>
          </div>


          <div className="space-y-4 ">
            <div className="flex items-center gap-2 text-zinc-400">
              <Terminal size={18} />
              <span className="text-sm font-medium">Project ID</span>
            </div>
            <div className="flex items-center gap-2">
              <code className="text-xs text-zinc-400 bg-zinc-900/50 border border-zinc-800 rounded-lg px-4 py-2 font-mono">
                {sessionId}
              </code>
              <button 
                onClick={() => copyToClipboard(sessionId)}
                className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors text-zinc-400 hover:text-white"
                title="Copy Project ID"
              >
                <Copy size={14} />
              </button>
            </div>
          </div>
        </section>

        {/* Visibility Section */}
        <section className="space-y-4">
          <div className="flex flex-col gap-1">
            <h3 className="text-sm font-medium text-white">Project Visibility</h3>
            <p className="text-xs text-zinc-500">
              Control who can see and access your project. <span className="text-blue-500 cursor-pointer hover:underline">Upgrade your plan</span> to keep your project private.
            </p>
          </div>
          
          <div className="relative max-w-md">
            <select
              value={visibility}
              onChange={(e) => handleVisibilityChange(e.target.value)}
              disabled={isUpdatingVisibility}
              className="w-full appearance-none bg-zinc-900/50 border border-zinc-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500/50 transition-colors cursor-pointer"
            >
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500 flex items-center gap-2">
              {visibility === "public" ? <Globe size={16} /> : <Lock size={16} />}
              <ChevronRight size={16} className="rotate-90" />
            </div>
          </div>
        </section>

        {/* Navigation Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button 
            onClick={onOpenIntegrations}
            className="flex items-center justify-between p-4 bg-zinc-800 hover:bg-zinc-800/50 border border-zinc-800/50 rounded-xl transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-600/10 rounded-lg text-purple-400 group-hover:bg-purple-600/20 transition-colors">
                <LinkIcon size={18} />
              </div>
              <div className="text-left">
                <span className="text-sm font-medium text-zinc-200 block">Conections</span>
                <span className="text-xs text-zinc-500">Connect external tools</span>
              </div>
            </div>
            <ChevronRight size={18} className="text-zinc-600 group-hover:text-white transition-colors" />
          </button>
          
          <button className="flex items-center justify-between p-4 bg-zinc-800 hover:bg-zinc-800/50 border border-zinc-800/50 rounded-xl transition-colors group">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-600/10 rounded-lg text-emerald-400 group-hover:bg-emerald-600/20 transition-colors">
                <Globe2 size={18} />
              </div>
              <div className="text-left">
                <span className="text-sm font-medium text-zinc-200 block">Custom domain</span>
                <span className="text-xs text-zinc-500">Host on your own URL</span>
              </div>
            </div>
            <ChevronRight size={18} className="text-zinc-600 group-hover:text-white transition-colors" />
          </button>
        </div>

        {/* Delete Section */}
        <section className="pt-8 border-t border-zinc-800/30">
          <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-6 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-red-500">Danger Zone</h3>
              <p className="text-xs text-zinc-500 mt-1">Permanently delete this project and all its data. This cannot be undone.</p>
            </div>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-red-500/50 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
              {isDeleting ? "Deleting..." : "Delete project"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProjectSettingsPanel;
