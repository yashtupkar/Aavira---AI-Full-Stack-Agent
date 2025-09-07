import { useState, useEffect, useRef } from "react";
import Footer from "../components/globalComponents/Footer";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { setUser } from "../../redux/authSlice";
import { toast } from "react-hot-toast";
import MyProjects from "../components/globalComponents/MyProjects";
import MySubscription from "../components/globalComponents/MySubscription";
import Layout from "../layout/layout";
import { userData } from "../context/UserDetailContext";

const ProfileSettings = () => {
  const apiURL = import.meta.env.VITE_BASE_URL;
    const { userDetails } = userData();
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState("profile");



  const fileInputRef = useRef(null);

  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
  };

  // Single state object for profile data
  const [profileData, setProfileData] = useState({
    avatar: "",
    username: "",
    name: "",
    bio: "",
    email: "",
    phone: "",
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
        avatar: userData?.avatar || "",
        username: userData?.username || "",
        name: userData?.name || "",
        bio: userData?.bio || "",
        email: userData?.email || "",
        phone: userData?.phone || "",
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
    const { name, value, type, checked } = e.target;
    setProfileData((prevState) => ({
      ...prevState,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);

      const response = await axios.put(
        `${apiURL}/auth/update-user/${user._id}`,
        profileData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Get the updated user data from the response
      const updatedUser = response.data || {};

      // Update local state
      setProfileData((prevData) => ({
        avatar: updatedUser?.avatar || prevData.avatar,
        username: updatedUser?.username || prevData.username,
        name: updatedUser?.name || prevData.name,
        bio: updatedUser?.bio || prevData.bio,
        email: updatedUser?.email || prevData.email,
        phone: updatedUser?.phone || prevData.phone,
      }));

      // Update Redux state with the proper structure
      if (Object.keys(updatedUser).length > 0) {
        dispatch(
          setUser({
            user: { ...user, ...updatedUser },
            token: token,
          })
        );
      }

      toast.success("Profile updated successfully!");
      setIsLoading(false);
    } catch (error) {
      console.error("Error saving profile:", error);
      toast.error("Failed to update profile.");
      setIsLoading(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // 1. Show instant preview using local URL (unchanged)
    const previewUrl = URL.createObjectURL(file);
    setProfileData((prev) => ({
      ...prev,
      avatar: previewUrl,
    }));

    // 2. Prepare form data (unchanged)
    const formData = new FormData();
    formData.append("file", file);

    try {
      // 3. Upload using axios (updated to handle Cloudinary response)
      const response = await axios.post(`${apiURL}/upload`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        withCredentials: true, // Include cookies if using auth
      });

      const data = response.data;

      // 4. Update with Cloudinary URL (changed from data.avatarUrl to data.url)
      if (data.url) {
        setProfileData((prev) => ({
          ...prev,
          avatar: data.url, // Use Cloudinary URL
          avatarPublicId: data.public_id, // Store public_id if needed for deletion
        }));

        // Revoke the local preview URL to free memory
        URL.revokeObjectURL(previewUrl);
      }

      toast.success("Avatar uploaded successfully!");
    } catch (error) {
      console.error("Error uploading file:", error);

      // Revoke the preview URL on error too
      URL.revokeObjectURL(previewUrl);

      // Reset avatar if upload fails
      setProfileData((prev) => ({
        ...prev,
        avatar: prev.originalAvatar, // Or null/fallback image
      }));

      toast.error(error.response?.data?.message || "Error uploading avatar.");
    }
  };

 return (
  <Layout>
    <div className="min-h-screen pt-10 bg-gradient-to-b from-gray-100 to-white dark:from-gray-900 dark:to-black text-gray-900 dark:text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        {/* Header */}
        <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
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
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              ></path>
            </svg>
            <span className="text-sm">Profile</span>
          </button>
          <button
            className={`flex items-center ${
              activeTab === "projects"
                ? "bg-gradient-to-r from-green-500 to-blue-500 text-white"
                : "text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800"
            } px-3 sm:px-4 py-2 rounded-md transition-colors font-medium text-sm sm:text-base`}
            onClick={() => handleTabChange("projects")}
          >
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              ></path>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              ></path>
            </svg>
            <span className="text-sm">Projects</span>
          </button>
          <button
            className={`flex items-center ${
              activeTab === "subscription"
                ? "bg-gradient-to-r from-green-500 to-blue-500 text-white"
                : "text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800"
            } px-3 sm:px-4 py-2 rounded-md transition-colors font-medium text-sm sm:text-base`}
            onClick={() => handleTabChange("subscription")}
          >
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
              ></path>
            </svg>
            <span className="text-sm">Plan & Bills</span>
          </button>
        </div>
        <hr className="border-gray-300 dark:border-gray-700 sm:mb-6" />

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
          </div>
        ) : (
          <>
            {activeTab === "profile" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
                {/* Left Column - Profile Picture */}
                <div className="md:col-span-1">
                  <div className="bg-white dark:bg-gray-950 border border-gray-300 dark:border-gray-600 rounded-xl p-4 sm:p-6 shadow-lg">
                    <div className="flex flex-col items-center">
                      <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 mb-4 border-2 border-gray-400 dark:border-gray-400 shadow-lg">
                        <img
                          src={profileData?.avatar}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="text-base sm:text-lg font-medium mb-2 text-gray-800 dark:text-white">
                        {profileData.username || "Username"}
                      </p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                        ref={fileInputRef}
                      />

                      <button
                        onClick={() => fileInputRef.current.click()}
                        className="bg-gradient-to-r cursor-pointer from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white text-xs sm:text-sm px-4 py-2 rounded-md transition-colors w-full"
                      >
                        Edit Avatar
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Column - Form */}
                <div className="md:col-span-2">
                  <form
                    onSubmit={handleSave}
                    className="space-y-4 sm:space-y-6"
                  >
                    {/* Username Block */}
                    <div className="bg-white dark:bg-gray-950 p-4 sm:p-6 rounded-xl shadow-lg border border-gray-300 dark:border-gray-700 hover:border-indigo-500 transition-colors">
                      <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 flex items-center text-gray-800 dark:text-white">
                        <svg
                          className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2 text-indigo-500 dark:text-indigo-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          ></path>
                        </svg>
                        Username
                      </h3>
                      <div>
                        <label htmlFor="username" className="sr-only">
                          Username
                        </label>
                        <div className="flex flex-col sm:flex-row gap-3">
                          <input
                            type="text"
                            id="username"
                            name="username"
                            value={profileData.username}
                            onChange={handleChange}
                            className="flex-grow bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg p-2 sm:p-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm sm:text-base"
                            placeholder="Username"
                          />
                          <button
                            type="button"
                            className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white px-4 py-2 rounded-lg transition-colors text-sm sm:text-base whitespace-nowrap"
                          >
                            Set Username
                          </button>
                        </div>
                        <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm mt-2">
                          This is your public username, and address for your
                          profile: devplex.dev/@{profileData.username || "username"}
                        </p>
                      </div>
                    </div>

                    {/* Name Block */}
                    <div className="bg-white dark:bg-gray-950 p-4 sm:p-6 rounded-xl shadow-lg border border-gray-300 dark:border-gray-700 hover:border-indigo-500 transition-colors">
                      <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 flex items-center text-gray-800 dark:text-white">
                        <svg
                          className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2 text-indigo-500 dark:text-indigo-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                          ></path>
                        </svg>
                        Name
                      </h3>
                      <div>
                        <label
                          htmlFor="name"
                          className="block text-gray-600 dark:text-gray-300 mb-1 sm:mb-2 text-sm"
                        >
                          Display Name
                        </label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={profileData.name}
                          onChange={handleChange}
                          className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg p-2 sm:p-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm sm:text-base"
                          placeholder="Your name"
                        />
                      </div>
                    </div>

                    {/* Description Block */}
                    <div className="bg-white dark:bg-gray-950 p-4 sm:p-6 rounded-xl shadow-lg border border-gray-300 dark:border-gray-700 hover:border-indigo-500 transition-colors">
                      <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 flex items-center text-gray-800 dark:text-white">
                        <svg
                          className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2 text-indigo-500 dark:text-indigo-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 0L11.828 15H9v-2.828l8.586-8.586z"
                          ></path>
                        </svg>
                        Bio
                      </h3>
                      <div>
                        <label
                          htmlFor="bio"
                          className="block text-gray-600 dark:text-gray-300 mb-1 sm:mb-2 text-sm"
                        >
                          Description
                        </label>
                        <textarea
                          id="bio"
                          name="bio"
                          value={profileData.bio}
                          onChange={handleChange}
                          rows="3"
                          className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg p-2 sm:p-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm sm:text-base"
                          placeholder="A short bio"
                        />
                        <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm mt-2">
                          Tell others a bit about yourself or your work
                        </p>
                      </div>
                    </div>

                    {/* Contact Information Block */}
                    <div className="bg-white dark:bg-gray-950 p-4 sm:p-6 rounded-xl shadow-lg border border-gray-300 dark:border-gray-700 hover:border-indigo-500 transition-colors">
                      <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 flex items-center text-gray-800 dark:text-white">
                        <svg
                          className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2 text-indigo-500 dark:text-indigo-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                          ></path>
                        </svg>
                        Contact Information
                      </h3>

                      {/* Email */}
                      <div className="mb-4">
                        <label
                          htmlFor="email"
                          className="block text-gray-600 dark:text-gray-300 mb-1 sm:mb-2 text-sm"
                        >
                          Email
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={profileData.email}
                          onChange={handleChange}
                          className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg p-2 sm:p-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm sm:text-base"
                          placeholder="your@email.com"
                        />
                      </div>

                      {/* Phone */}
                      <div>
                        <label
                          htmlFor="phone"
                          className="block text-gray-600 dark:text-gray-300 mb-1 sm:mb-2 text-sm"
                        >
                          Phone
                        </label>
                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          value={profileData.phone}
                          onChange={handleChange}
                          className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg p-2 sm:p-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm sm:text-base"
                          placeholder="Your phone number"
                        />
                      </div>
                    </div>

                    {/* Save Button */}
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={isLoading}
                        className={`bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white px-4 py-2 rounded-lg transition-colors ${
                          isLoading ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                      >
                        {isLoading ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
            {activeTab === "projects" && (
              <>
                <MyProjects />
              </>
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
