import { useState, useEffect } from "react";
import Footer from "../components/globalComponents/Footer";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { setUser } from "../../redux/authSlice";
import { toast } from "react-hot-toast";
import MySubscription from "../components/globalComponents/MySubscription";
import Layout from "../layout/layout";
import { userData } from "../context/UserDetailContext";
import { Helmet } from "react-helmet";
import CustomAvatar from "../components/globalComponents/CustomAvatar";
import {
  User,
  CreditCard,
  Edit3,
  Mail,
  Lock,
  AlertTriangle,
  Save,
  X,
  Loader2,
  Activity,
} from "lucide-react";
import DeleteUserPopup from "../components/modals/DeleteUserModal";
import { useNavigate, useSearchParams } from "react-router-dom";
import UsageHistoryTable from "../components/UserComponents/UsageHistoryTable";

const ProfileSettings = () => {
  const apiURL = import.meta.env.VITE_BASE_URL;
  const { userDetails } = userData();
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(() => {
    const tab = searchParams.get("tab");
    if (tab === "billing") return "subscription";
    if (tab === "usage") return "usage";
    return "profile";
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteUserOpen, setIsDeleteUserOpen] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "billing") {
      setActiveTab("subscription");
    } else if (tab === "usage") {
      setActiveTab("usage");
    } else {
      setActiveTab("profile");
    }
  }, [searchParams]);

  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
    let tabParam = "profile";
    if (tabName === "subscription") tabParam = "billing";
    if (tabName === "usage") tabParam = "usage";
    setSearchParams({ tab: tabParam });
  };

  // Simplified state object for profile data
  const [profileData, setProfileData] = useState({
    username: "",
    name: "",
    email: "",
  });

  // Temporary state for editing
  const [editData, setEditData] = useState({
    username: "",
    name: "",
    email: "",
  });

  // Loading state
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserData = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${apiURL}/auth/user/${user._id}`);
      const userData = response.data;

      // Update state with fetched data
      setProfileData({
        username: userData?.username || "",
        name: userData?.name || "",
        email: userData?.email || "",
        avatar:
          userData?.avatar || userData?.image || userData?.profilePicture || "",
      });

      setEditData({
        username: userData?.username || "",
        name: userData?.name || "",
        email: userData?.email || "",
        avatar:
          userData?.avatar || userData?.image || userData?.profilePicture || "",
      });

      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching user data:", error);
      toast.error("Failed to load profile data");
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) {
      fetchUserData();
    }
  }, [user?._id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleEdit = () => {
    setIsEditing(true);
    // Copy current profile data to edit data
    setEditData({ ...profileData });
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset edit data to original profile data
    setEditData({ ...profileData });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);

      const response = await axios.put(
        `${apiURL}/api/update-user/${user._id}`,
        editData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Get the updated user data from the response
      const updatedUser = response.data || {};

      // Update local state
      setProfileData({
        username: updatedUser?.username || editData.username,
        name: updatedUser?.name || editData.name,
        email: updatedUser?.email || editData.email,
      });

      // Update Redux state with the proper structure
      if (Object.keys(updatedUser).length > 0) {
        dispatch(
          setUser({
            user: { ...user, ...updatedUser },
            token: token,
          })
        );
      }

      setIsEditing(false);
      toast.success("Profile updated successfully!");
      setIsLoading(false);
    } catch (error) {
      console.error("Error saving profile:", error);
      toast.error("Failed to update profile.");
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    navigate("/reset-password");
  };

  const handleDeleteAccount = async () => {
    setIsDeleteUserOpen(true);
  };

  const Skeleton = ({ className }) => (
    <div
      className={`animate-pulse bg-zinc-200 dark:bg-zinc-700 rounded ${className}`}
    />
  );

  return (
    <Layout>
      {isDeleteUserOpen && (
        <DeleteUserPopup
          isOpen={isDeleteUserOpen}
          onClose={() => setIsDeleteUserOpen(false)}
        />
      )}

      <Helmet>
        <title>Profile Settings - Devplex</title>
      </Helmet>
      <div className="min-h-screen pt-20 bg-white dark:bg-black dark:text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          {/* Header */}
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-white dark:to-zinc-400 bg-clip-text text-transparent">
                Profile Settings
              </h1>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-zinc-600 dark:text-zinc-400 text-sm">
                  Current Membership:
                </span>
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 capitalize">
                  {userDetails?.subscription?.plan || "Free"}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex p-1 bg-zinc-100 dark:bg-zinc-900/50 rounded-xl w-fit mb-8 border border-zinc-200 dark:border-zinc-800">
            <button
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === "profile"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
              onClick={() => handleTabChange("profile")}
            >
              <User size={16} />
              Profile
            </button>
            <button
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === "subscription"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
              onClick={() => handleTabChange("subscription")}
            >
              <CreditCard size={16} />
              Plan & Bills
            </button>
            <button
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === "usage"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
              onClick={() => handleTabChange("usage")}
            >
              <Activity size={16} />
              Usage
            </button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column Skeleton */}
              <div className="lg:col-span-4">
                <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 shadow-sm">
                  <div className="flex flex-col items-center">
                    <Skeleton className="w-24 h-24 rounded-full mb-6" />
                    <Skeleton className="h-6 w-40 mb-3" />
                    <Skeleton className="h-4 w-32 mb-4" />
                    <Skeleton className="h-8 w-48 rounded-full" />
                  </div>
                </div>
              </div>

              {/* Right Column Skeleton */}
              <div className="lg:col-span-8 space-y-6">
                <div className="bg-white dark:bg-zinc-900/50 p-8 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 space-y-6">
                  <div className="flex items-center gap-4 mb-2">
                    <Skeleton className="h-10 w-10 rounded-lg" />
                    <div>
                      <Skeleton className="h-6 w-40 mb-2" />
                      <Skeleton className="h-4 w-60" />
                    </div>
                  </div>
                  <Skeleton className="h-12 w-full rounded-lg" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                </div>

                <div className="bg-white dark:bg-zinc-900/50 p-8 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center gap-4 mb-6">
                    <Skeleton className="h-10 w-10 rounded-lg" />
                    <div>
                      <Skeleton className="h-6 w-32 mb-2" />
                      <Skeleton className="h-4 w-48" />
                    </div>
                  </div>
                  <Skeleton className="h-10 w-40 rounded-lg" />
                </div>
              </div>
            </div>
          ) : (
            <>
              {activeTab === "profile" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left Column - Profile Info */}
                  <div className="lg:col-span-4">
                    <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 shadow-sm text-center sticky top-24">
                      <div className="relative inline-block mb-6">
                          <CustomAvatar
                            user={profileData}
                            size="large"
                            className="w-24 h-24 text-3xl rounded-full"
                          />
                      </div>
                      <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-1">
                        {profileData.name || "User"}
                      </h2>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6 font-medium">
                        @{profileData.username || "username"}
                      </p>
                      <div className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-50 dark:bg-zinc-800/50 rounded-full text-sm font-medium text-zinc-600 dark:text-zinc-300 border border-zinc-100 dark:border-zinc-700/50">
                        <Mail size={14} />
                        {profileData.email}
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Form */}
                  <div className="lg:col-span-8 space-y-6">
                    {/* Profile Information Section */}
                    <div className="bg-white dark:bg-zinc-900/50 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                      <div className="p-6 sm:p-8">
                        <div className="flex items-center justify-between mb-8">
                          <div className="flex items-center gap-4">
                            <div className="p-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-xl">
                              <User className="w-6 h-6 text-zinc-600 dark:text-zinc-400" />
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                                Personal Details
                              </h3>
                              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                                Manage your public profile information
                              </p>
                            </div>
                          </div>
                          {!isEditing && (
                            <button
                              type="button"
                              onClick={handleEdit}
                              className="flex items-center gap-2 px-4 py-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-lg text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors shadow-sm"
                            >
                              <Edit3 size={16} />
                              Edit
                            </button>
                          )}
                        </div>

                        <form onSubmit={handleSave} className="space-y-6">
                          {/* Username */}
                          <div>
                            <label
                              htmlFor="username"
                              className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2"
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
                                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white focus:border-transparent text-sm transition-all shadow-sm"
                                placeholder="Username"
                              />
                            ) : (
                              <div className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50 rounded-xl px-4 py-3 text-zinc-900 dark:text-white text-sm font-medium">
                                {profileData.username || "No username set"}
                              </div>
                            )}
                            <p className="text-zinc-500 dark:text-zinc-500 text-xs mt-2 pl-1">
                              This is your public username: devplex.dev/@
                              {profileData.username || "username"}
                            </p>
                          </div>

                          {/* Name */}
                          <div>
                            <label
                              htmlFor="name"
                              className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2"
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
                                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white focus:border-transparent text-sm transition-all shadow-sm"
                                placeholder="Your name"
                              />
                            ) : (
                              <div className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50 rounded-xl px-4 py-3 text-zinc-900 dark:text-white text-sm font-medium">
                                {profileData.name || "No name set"}
                              </div>
                            )}
                          </div>

                          {/* Email */}
                          <div>
                            <label
                              htmlFor="email"
                              className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2"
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
                                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white focus:border-transparent text-sm transition-all shadow-sm"
                                placeholder="your@email.com"
                              />
                            ) : (
                              <div className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50 rounded-xl px-4 py-3 text-zinc-900 dark:text-white text-sm font-medium flex items-center gap-2">
                                <Mail className="w-4 h-4 text-zinc-400" />
                                {profileData.email || "No email set"}
                              </div>
                            )}
                          </div>

                          {/* Save/Cancel Buttons */}
                          {isEditing && (
                            <div className="flex gap-3 pt-2">
                              <button
                                type="submit"
                                disabled={isLoading}
                                className="flex items-center gap-2 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white hover:bg-zinc-800 dark:hover:bg-zinc-100 px-5 py-2.5 rounded-xl transition-all text-sm font-medium shadow-sm"
                              >
                                {isLoading ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Save className="w-4 h-4" />
                                )}
                                {isLoading ? "Saving..." : "Save Changes"}
                              </button>
                              <button
                                type="button"
                                onClick={handleCancel}
                                className="flex items-center gap-2 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700 px-5 py-2.5 rounded-xl transition-all text-sm font-medium"
                              >
                                <X className="w-4 h-4" />
                                Cancel
                              </button>
                            </div>
                          )}
                        </form>
                      </div>
                    </div>

                    {/* Password Reset Block */}
                    <div className="bg-white dark:bg-zinc-900/50 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                      <div className="p-6 sm:p-8">
                        <div className="flex items-center gap-4 mb-6">
                          <div className="p-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-xl">
                            <Lock className="w-6 h-6 text-zinc-600 dark:text-zinc-400" />
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                              Security
                            </h3>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                              Manage your password and account security
                            </p>
                          </div>
                        </div>

                        <div>
                          <button
                            type="button"
                            onClick={handlePasswordReset}
                            className="bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white hover:bg-zinc-800 dark:hover:bg-zinc-100 px-5 py-3 rounded-xl transition-all text-sm font-medium shadow-sm"
                          >
                            Reset Password
                          </button>
                          <p className="text-zinc-500 dark:text-zinc-400 text-xs mt-3">
                            We'll send a password reset link to your email
                            address
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Danger Zone */}
                    <div className="bg-white dark:bg-zinc-900/50 rounded-2xl shadow-sm border border-red-200 dark:border-red-900/30 overflow-hidden">
                      <div className="p-6 sm:p-8">
                        <div className="flex items-center gap-4 mb-6">
                          <div className="p-2.5 bg-red-50 dark:bg-red-900/20 rounded-xl">
                            <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                              Danger Zone
                            </h3>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                              Irreversible account actions
                            </p>
                          </div>
                        </div>

                        <div>
                          <p className="text-zinc-600 dark:text-zinc-300 text-sm mb-5 leading-relaxed">
                            Once you delete your account, there is no going
                            back. This will permanently delete your profile,
                            subscription data, and all associated resources.
                            Please be certain.
                          </p>
                          <button
                            type="button"
                            onClick={handleDeleteAccount}
                            className="bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/20 border border-red-200 dark:border-red-900/30 px-5 py-3 rounded-xl transition-all text-sm font-medium"
                          >
                            Delete Account
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "subscription" && (
                <>
                  <MySubscription />
                </>
              )}

              {activeTab === "usage" && (
                <div className="w-full">
                  <UsageHistoryTable userId={user?._id} />
                </div>
              )}
            </>
          )}
        </div>
        <Footer />
      </div>
    </Layout>
  );
};

export default ProfileSettings;
