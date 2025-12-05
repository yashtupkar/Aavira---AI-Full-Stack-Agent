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
} from "lucide-react";
import DeleteUserPopup from "../components/modals/DeleteUserModal";
import { useNavigate, useSearchParams } from "react-router-dom";

const ProfileSettings = () => {
  const apiURL = import.meta.env.VITE_BASE_URL;
  const { userDetails } = userData();
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);
  
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(() => {
    const tab = searchParams.get("tab");
    return tab === "billing" ? "subscription" : "profile";
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteUserOpen, setIsDeleteUserOpen] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "billing") {
      setActiveTab("subscription");
    } else {
      setActiveTab("profile");
    }
  }, [searchParams]);

  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
    const tabParam = tabName === "subscription" ? "billing" : "profile";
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
      });

      setEditData({
        username: userData?.username || "",
        name: userData?.name || "",
        email: userData?.email || "",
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
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
          {/* Header */}
          <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
                Profile Settings
              </h1>
              <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-base">
                Membership:{" "}
                <span className="bg-gradient-to-r from-yellow-500 to-yellow-700 dark:from-yellow-400 dark:to-yellow-600 bg-clip-text text-transparent font-semibold">
                  {userDetails?.subscription?.plan === "free"
                    ? "Free"
                    : userDetails?.subscription?.plan === "starter"
                    ? "Starter"
                    : userDetails?.subscription?.plan === "buisness"
                    ? "Buisness"
                    : userDetails?.subscription?.plan === "enterprise"
                    ? "Enterprise"
                    : "Free"}
                </span>
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 overflow-x-auto pb-1">
            <button
              className={`flex text-sm items-center ${
                activeTab === "profile"
                  ? "bg-gradient-to-r from-green-500 to-blue-500 text-white"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800"
              } px-3 sm:px-4 py-2 rounded-md transition-colors font-medium text-sm sm:text-base`}
              onClick={() => handleTabChange("profile")}
            >
              <User className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
              <span className="text-sm">Profile</span>
            </button>

            <button
              className={`flex items-center ${
                activeTab === "subscription"
                  ? "bg-gradient-to-r from-green-500 to-blue-500 text-white"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800"
              } px-3 sm:px-4 py-2 rounded-md transition-colors font-medium text-sm sm:text-base`}
              onClick={() => handleTabChange("subscription")}
            >
              <CreditCard className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
              <span className="text-sm">Plan & Bills</span>
            </button>
          </div>
          <hr className="border-gray-300 dark:border-gray-700 sm:mb-6" />

          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 py-6">
              {/* Left Column Skeleton */}
              <div className="lg:col-span-1">
                <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
                  <div className="flex flex-col items-center">
                    <Skeleton className="w-18 h-18 rounded-xl mb-5" />
                    <Skeleton className="h-5 w-32 mb-2" />
                    <Skeleton className="h-4 w-40" />
                  </div>
                </div>
              </div>

              {/* Right Column Skeleton */}
              <div className="lg:col-span-3 space-y-5">
                <div className="bg-white dark:bg-zinc-900/50 p-5 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800 space-y-4">
                  <Skeleton className="h-6 w-40 mb-4" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>

                <div className="bg-white dark:bg-zinc-900/50 p-5 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800">
                  <Skeleton className="h-6 w-32 mb-4" />
                  <Skeleton className="h-10 w-40" />
                </div>

                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-5 rounded-xl shadow-sm">
                  <Skeleton className="h-6 w-32 mb-4" />
                  <Skeleton className="h-10 w-40" />
                </div>
              </div>
            </div>
          ) : (
            <>
              {activeTab === "profile" && (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  {/* Left Column - Profile Info */}
                  <div className="lg:col-span-1">
                    <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
                      <div className="flex flex-col items-center">
                        <div className="relative mb-5">
                          <CustomAvatar user={profileData.name} size="large" />
                        </div>
                        {profileData.username ? (
                          <p className="text-lg font-medium mb-2 truncate max-w-[200px] text-zinc-900 dark:text-white">
                            {profileData.username || "Username"}
                          </p>
                        ) : (
                          <p className="text-lg font-medium mb-2 text-zinc-900 dark:text-white">
                            {profileData.name || "Username"}
                          </p>
                        )}
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 text-center">
                          {profileData.email || "Email"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Form */}
                  <div className="lg:col-span-3">
                    <form onSubmit={handleSave} className="space-y-5">
                      {/* Profile Information Section */}
                      <div className="bg-white dark:bg-zinc-900/50 p-5 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-semibold flex items-center text-zinc-900 dark:text-white">
                            <User className="w-5 h-5 mr-2 text-zinc-600 dark:text-zinc-400" />
                            Profile Information
                          </h3>
                          {!isEditing && (
                            <button
                              type="button"
                              onClick={handleEdit}
                              className="flex items-center gap-2 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white hover:bg-zinc-800 dark:hover:bg-zinc-100 px-4 py-2 rounded-lg transition-colors text-sm font-medium"
                            >
                              <Edit3 className="w-4 h-4" />
                              Edit
                            </button>
                          )}
                        </div>

                        <div className="space-y-4">
                          {/* Username */}
                          <div>
                            <label
                              htmlFor="username"
                              className="block text-zinc-600 dark:text-zinc-300 mb-2 text-sm"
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
                                className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:border-transparent text-sm"
                                placeholder="Username"
                              />
                            ) : (
                              <div className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3 text-zinc-900 dark:text-white text-sm">
                                {profileData.username || "No username set"}
                              </div>
                            )}
                            <p className="text-zinc-500 dark:text-zinc-400 text-xs mt-2">
                              This is your public username: devplex.dev/@
                              {profileData.username || "username"}
                            </p>
                          </div>

                          {/* Name */}
                          <div>
                            <label
                              htmlFor="name"
                              className="block text-zinc-600 dark:text-zinc-300 mb-2 text-sm"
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
                                className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:border-transparent text-sm"
                                placeholder="Your name"
                              />
                            ) : (
                              <div className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3 text-zinc-900 dark:text-white text-sm">
                                {profileData.name || "No name set"}
                              </div>
                            )}
                          </div>

                          {/* Email */}
                          <div>
                            <label
                              htmlFor="email"
                              className="block text-zinc-600 dark:text-zinc-300 mb-2 text-sm"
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
                                className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:border-transparent text-sm"
                                placeholder="your@email.com"
                              />
                            ) : (
                              <div className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-4 py-3 text-zinc-900 dark:text-white text-sm flex items-center gap-2">
                                <Mail className="w-4 h-4 text-zinc-400" />
                                {profileData.email || "No email set"}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Save/Cancel Buttons */}
                        {isEditing && (
                          <div className="flex gap-3 mt-6">
                            <button
                              type="submit"
                              disabled={isLoading}
                              className="flex items-center gap-2 bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white hover:bg-zinc-800 dark:hover:bg-zinc-100 px-4 py-2 rounded-lg transition-colors text-sm font-medium"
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
                              className="flex items-center gap-2 bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-white hover:bg-zinc-300 dark:hover:bg-zinc-600 px-4 py-2 rounded-lg transition-colors text-sm font-medium"
                            >
                              <X className="w-4 h-4" />
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Password Reset Block */}
                      <div className="bg-white dark:bg-zinc-900/50 p-5 rounded-xl shadow-sm border border-zinc-200 dark:border-zinc-800">
                        <h3 className="text-lg font-semibold mb-4 flex items-center text-zinc-900 dark:text-white">
                          <Lock className="w-5 h-5 mr-2 text-zinc-600 dark:text-zinc-400" />
                          Password
                        </h3>
                        <div>
                          <button
                            type="button"
                            onClick={handlePasswordReset}
                            className="bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white hover:bg-zinc-800 dark:hover:bg-zinc-100 px-4 py-3 rounded-lg transition-colors text-sm font-medium"
                          >
                            Reset Password
                          </button>
                          <p className="text-zinc-500 dark:text-zinc-400 text-xs mt-2">
                            We'll send a password reset link to your email
                            address
                          </p>
                        </div>
                      </div>

                      {/* Danger Zone */}
                      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-5 rounded-xl shadow-sm">
                        <h3 className="text-lg font-semibold mb-4 flex items-center text-red-800 dark:text-red-200">
                          <AlertTriangle className="w-5 h-5 mr-2" />
                          Danger Zone
                        </h3>
                        <div>
                          <p className="text-red-700 dark:text-red-300 text-sm mb-4">
                            Once you delete your account, there is no going
                            back. Please be certain.
                          </p>
                          <button
                            type="button"
                            onClick={handleDeleteAccount}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-lg transition-colors text-sm font-medium"
                          >
                            Delete Account
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {activeTab === "subscription" && (
                <>
                  <MySubscription />
                </>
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
