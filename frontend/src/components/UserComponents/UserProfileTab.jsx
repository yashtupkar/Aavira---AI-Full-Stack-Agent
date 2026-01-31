import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { setUser } from "../../../redux/authSlice";
import { toast } from "react-hot-toast";
import { userData } from "../../context/UserDetailContext";
import CustomAvatar from "../globalComponents/CustomAvatar";
import {
  User,
  Edit3,
  Mail,
  Lock,
  AlertTriangle,
  Save,
  X,
  Loader2,
} from "lucide-react";
import DeleteUserPopup from "../modals/DeleteUserModal";
import { useNavigate } from "react-router-dom";

const Skeleton = ({ className }) => (
  <div
    className={`animate-pulse bg-zinc-200 dark:bg-zinc-700 rounded ${className}`}
  />
);

const UserProfileTab = () => {
  const apiURL = import.meta.env.VITE_BASE_URL;
  const { userDetails, loading, refetchUser } = userData();
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleteUserOpen, setIsDeleteUserOpen] = useState(false);

  const [profileData, setProfileData] = useState({
    username: "",
    name: "",
    email: "",
    avatar: "",
  });

  const [editData, setEditData] = useState({
    username: "",
    name: "",
    email: "",
    avatar: "",
  });

  useEffect(() => {
    if (user) {
      const data = {
        username: user.username || "",
        name: user.name || "",
        email: user.email || "",
        avatar:
          user?.avatar ||
          "",
      };
      setProfileData(data);
      if (!isEditing) {
        setEditData(data);
      }
    }
  }, [user, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditData({ ...profileData });
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData({ ...profileData });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      const response = await axios.put(
        `${apiURL}/api/update-user/${user._id}`,
        editData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const updatedUser = response.data || {};

      if (Object.keys(updatedUser).length > 0) {
        dispatch(
          setUser({
            user: { ...user, ...updatedUser },
            token: token,
          }),
        );
      }

      await refetchUser();

      setIsEditing(false);
      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error("Error saving profile:", error);
      toast.error("Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = () => {
    setIsDeleteUserOpen(true);
  };

  const handlePasswordReset = () => {
    navigate("/reset-password");
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4">
          <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 shadow-sm">
            <div className="flex flex-col items-center">
              <Skeleton className="w-20 h-20 rounded-full mb-4" />
              <Skeleton className="h-5 w-32 mb-2" />
              <Skeleton className="h-3 w-24 mb-3" />
              <Skeleton className="h-7 w-40 rounded-full" />
            </div>
          </div>
        </div>
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white dark:bg-zinc-900/50 p-4 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex items-center gap-3 mb-1">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <div>
                <Skeleton className="h-5 w-32 mb-1" />
                <Skeleton className="h-3 w-48" />
              </div>
            </div>
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {isDeleteUserOpen && (
        <DeleteUserPopup
          isOpen={isDeleteUserOpen}
          onClose={() => setIsDeleteUserOpen(false)}
        />
      )}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column - Profile Info */}
        <div className="lg:col-span-4">
          <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm text-center sticky top-20">
            <div className="relative inline-block mb-4">
              <CustomAvatar
                user={user}
                size="large"
                className="w-20 h-20 text-2xl rounded-full"
              />
            </div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-0.5">
              {profileData.name || "User"}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4 font-medium">
              @{profileData.username || "username"}
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800/50 rounded-full text-xs font-medium text-zinc-600 dark:text-zinc-300 border border-zinc-100 dark:border-zinc-700/50">
              <Mail size={12} />
              {profileData.email}
            </div>
          </div>
        </div>

        {/* Right Column - Form */}
        <div className="lg:col-span-8 space-y-4">
          {/* Profile Information Section */}
          <div className="bg-white dark:bg-zinc-900/50 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            <div className="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                    <User className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                      Personal Details
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Manage your public profile information
                    </p>
                  </div>
                </div>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={handleEdit}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-lg text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors shadow-sm"
                  >
                    <Edit3 size={14} />
                    Edit
                  </button>
                )}
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                {/* Username */}
                <div>
                  <label
                    htmlFor="username"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    Username
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      id="username"
                      name="username"
                      value={editData.username}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white focus:border-transparent text-sm transition-all shadow-sm"
                      placeholder="Username"
                    />
                  ) : (
                    <div className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50 rounded-lg px-3 py-2 text-zinc-900 dark:text-white text-sm font-medium">
                      {profileData.username || "No username set"}
                    </div>
                  )}
                  <p className="text-zinc-500 dark:text-zinc-500 text-[10px] mt-1 pl-1">
                    Public: devplex.dev/@
                    {profileData.username || "username"}
                  </p>
                </div>

                {/* Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    Display Name
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={editData.name}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white focus:border-transparent text-sm transition-all shadow-sm"
                      placeholder="Your name"
                    />
                  ) : (
                    <div className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50 rounded-lg px-3 py-2 text-zinc-900 dark:text-white text-sm font-medium">
                      {profileData.name || "No name set"}
                    </div>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    Email Address
                  </label>
                  {isEditing ? (
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={editData.email}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white focus:border-transparent text-sm transition-all shadow-sm"
                      placeholder="your@email.com"
                    />
                  ) : (
                    <div className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50 rounded-lg px-3 py-2 text-zinc-900 dark:text-white text-sm font-medium flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-zinc-400" />
                      {profileData.email || "No email set"}
                    </div>
                  )}
                </div>

                {/* Save/Cancel Buttons */}
                {isEditing && (
                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="flex items-center gap-1.5 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white hover:bg-zinc-800 dark:hover:bg-zinc-100 px-4 py-2 rounded-lg transition-all text-xs font-medium shadow-sm"
                    >
                      {isSaving ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Save className="w-3.5 h-3.5" />
                      )}
                      {isSaving ? "Saving..." : "Save Changes"}
                    </button>
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="flex items-center gap-1.5 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700 px-4 py-2 rounded-lg transition-all text-xs font-medium"
                    >
                      <X className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* Password Reset Block */}
          <div className="bg-white dark:bg-zinc-900/50 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            <div className="p-4 sm:p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                  <Lock className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                    Security
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Manage password
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handlePasswordReset}
                className="bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white hover:bg-zinc-800 dark:hover:bg-zinc-100 px-3 py-1.5 rounded-lg transition-all text-xs font-medium shadow-sm whitespace-nowrap"
              >
                Reset Password
              </button>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-white dark:bg-zinc-900/50 rounded-xl shadow-sm border border-red-200 dark:border-red-900/30 overflow-hidden">
            <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                    Danger Zone
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Irreversible actions
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDeleteAccount}
                className="bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/20 border border-red-200 dark:border-red-900/30 px-3 py-1.5 rounded-lg transition-all text-xs font-medium whitespace-nowrap"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserProfileTab;
