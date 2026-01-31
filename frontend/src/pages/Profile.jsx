import { useState, useEffect } from "react";
import Footer from "../components/globalComponents/Footer";
import { useSelector } from "react-redux";
import MySubscription from "../components/globalComponents/MySubscription";
import Layout from "../layout/layout";
import { userData } from "../context/UserDetailContext";
import { Helmet } from "react-helmet";
import {
  User,
  CreditCard,
  Activity,
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import UsageHistoryTable from "../components/UserComponents/UsageHistoryTable";
import UserProfileTab from "../components/UserComponents/UserProfileTab";

const ProfileSettings = () => {
  const { userDetails } = userData();
  const { user } = useSelector((state) => state.auth);

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(() => {
    const tab = searchParams.get("tab");
    if (tab === "billing") return "subscription";
    if (tab === "usage") return "usage";
    return "profile";
  });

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

  return (
    <Layout>
      <Helmet>
        <title>Profile Settings - Devplex</title>
      </Helmet>
      <div className="min-h-screen pt-20 bg-white dark:bg-black dark:text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          {/* Header */}
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-white dark:to-zinc-400 bg-clip-text text-transparent">
                {activeTab === "profile"
                  ? "Profile Settings"
                  : activeTab === "subscription"
                    ? "Plan & Bills"
                    : "Usage History"}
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
          <div className="flex p-1 bg-zinc-100 dark:bg-zinc-900/50 rounded-xl w-fit mb-4 border border-zinc-200 dark:border-zinc-800">
            <button
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all ${
                activeTab === "profile"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
              onClick={() => handleTabChange("profile")}
            >
              <User size={14} />
              Profile
            </button>
            <button
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all ${
                activeTab === "subscription"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
              onClick={() => handleTabChange("subscription")}
            >
              <CreditCard size={14} />
              Plan & Bills
            </button>
            <button
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all ${
                activeTab === "usage"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
              onClick={() => handleTabChange("usage")}
            >
              <Activity size={14} />
              Usage
            </button>
          </div>

          {activeTab === "profile" && <UserProfileTab />}
          {activeTab === "subscription" && <MySubscription />}
          {activeTab === "usage" && (
            <div className="w-full">
              <UsageHistoryTable userId={user?._id} />
            </div>
          )}
        </div>
        <Footer />
      </div>
    </Layout>
  );
};

export default ProfileSettings;
