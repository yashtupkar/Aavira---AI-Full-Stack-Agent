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
      <div className="min-h-screen pt-20 bg-black text-zinc-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          {/* Header */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1
                style={{ fontFamily: "'Syne', sans-serif" }}
                className="text-2xl md:text-3xl font-semibold tracking-tight text-white"
              >
                {activeTab === "profile"
                  ? "Profile Settings"
                  : activeTab === "subscription"
                    ? "Plan & Billing"
                    : "Usage History"}
              </h1>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-zinc-400 text-xs">
                  Current Membership:
                </span>
                <span className="px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-[#272726] text-amber-300 border border-white/10 capitalize">
                  {userDetails?.subscription?.plan || "Free"}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="inline-flex p-1 bg-[#1d1d1c] rounded-full w-fit mb-6 border border-white/10">
            <button
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                activeTab === "profile"
                  ? "bg-[#272726] text-white border border-white/15 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200 border border-transparent"
              }`}
              onClick={() => handleTabChange("profile")}
            >
              <User size={13} />
              Profile
            </button>
            <button
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                activeTab === "subscription"
                  ? "bg-[#272726] text-white border border-white/15 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200 border border-transparent"
              }`}
              onClick={() => handleTabChange("subscription")}
            >
              <CreditCard size={13} />
              Plan &amp; Bills
            </button>
            <button
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                activeTab === "usage"
                  ? "bg-[#272726] text-white border border-white/15 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200 border border-transparent"
              }`}
              onClick={() => handleTabChange("usage")}
            >
              <Activity size={13} />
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
