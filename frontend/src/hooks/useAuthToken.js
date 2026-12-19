import { useDispatch, useSelector } from "react-redux";
import { refreshToken, logout } from "../redux/authActions";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

/**
 * ⚠️ SECURITY FIX: Custom hook for token management
 * Provides token refresh and logout functionality
 * Usage: const { refreshToken, logout } = useAuthToken();
 */
export const useAuthToken = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = useSelector((state) => state.auth);

  const handleRefreshToken = async () => {
    try {
      const newToken = await refreshToken(dispatch);
      if (newToken) {
        toast.success("Session refreshed");
        return newToken;
      } else {
        toast.error("Session expired. Please login again.");
        navigate("/login");
        return null;
      }
    } catch (error) {
      console.error("Token refresh error:", error);
      toast.error("Failed to refresh session");
      navigate("/login");
      return null;
    }
  };

  const handleLogout = async () => {
    try {
      await logout(dispatch);
      toast.success("Logged out successfully");
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Error during logout");
    }
  };

  const isTokenExpiringSoon = () => {
    // Check if token exists
    if (!token) return false;

    try {
      // Decode JWT to check expiration
      const parts = token.split(".");
      if (parts.length !== 3) return false;

      const decoded = JSON.parse(atob(parts[1]));
      const expiresAt = decoded.exp * 1000; // Convert to milliseconds
      const now = Date.now();
      const timeLeft = expiresAt - now;

      // Refresh if less than 1 hour left (3600000ms)
      return timeLeft < 3600000;
    } catch (error) {
      console.error("Error checking token expiry:", error);
      return false;
    }
  };

  return {
    refreshToken: handleRefreshToken,
    logout: handleLogout,
    isTokenExpiringSoon,
  };
};
