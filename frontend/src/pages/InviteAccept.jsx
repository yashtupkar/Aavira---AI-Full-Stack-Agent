import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";

const InviteAccept = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = useSelector((state) => state.auth);
  const [status, setStatus] = useState({ type: "idle", message: "", needsLogin: false });
  const apiURL = import.meta.env.VITE_BASE_URL;

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const inviteToken = params.get("token");
    if (!inviteToken) {
      setStatus({ type: "error", message: "Missing invitation token" });
      return;
    }
    if (!token) {
      setStatus({ type: "error", message: "Login required to accept invitation" });
      return;
    }
    const accept = async () => {
      setStatus({ type: "loading", message: "Accepting invitation..." });
      try {
        const res = await axios.post(
          `${apiURL}/api/invitations/accept`,
          { token: inviteToken },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const sessionId = res.data?.data?.sessionId;
        setStatus({ type: "success", message: "Invitation accepted" });
        if (sessionId) {
          navigate(`/workspace/${sessionId}`);
        }
      } catch (error) {
        const statusCode = error.response?.status;
        const msg = error.response?.data?.message || "Failed to accept invitation";
        const needsLogin = statusCode === 401 || /Invalid Token/i.test(msg);
        setStatus({ type: "error", message: msg, needsLogin });
      }
    };
    accept();
  }, [location.search, token, apiURL, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
      <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm w-[420px] max-w-[90%] text-center">
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-white mb-2">Project Invitation</h1>
        {status.type === "loading" && (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Accepting invitation...</p>
        )}
        {status.type === "success" && (
          <p className="text-sm text-green-600">Success! Redirecting to workspace...</p>
        )}
        {status.type === "error" && (
          <div>
            <p className="text-sm text-red-600 mb-3">{status.message}</p>
            {(!token || status.needsLogin) && (
              <button
                onClick={() => navigate("/login")}
                className="px-3 py-2 text-xs rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                Login to continue
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default InviteAccept;