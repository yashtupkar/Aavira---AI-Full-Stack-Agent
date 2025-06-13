import React, { useState, useRef, useEffect } from "react";
import { Settings, LogOut, User, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { logout } from "../../redux/authSlice";
import { useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import SettingPanel from "./SettingPanel";
import { useNavigate } from "react-router-dom";
import Loader from "../components/Loader";
import Avatar from "react-avatar";

export function DropdownMenu({ username, avatar }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [isLogout, setIsLogout] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isSettingOpen, setIsSettingOpen] = useState(false);

  const handleOpenPopup = () => {
    setIsSettingOpen(true);
  };

  const handleClosePopup = () => {
    setIsSettingOpen(false);
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("user");
    dispatch(logout());
    toast.success("Signed out successfully");
    setIsLogout(true);
    setTimeout(() => {
      navigate("/");
    }, 2000);
  };

  if (isLogout) {
    return (
      <Loader text="Logging Out" subtext="Redirecting you to homepage..." />
    );
  }

  const capitalizeFirst = (str) => {
    return str?.charAt(0).toUpperCase() + str?.slice(1).toLowerCase();
  };

  return (
    <>
      <SettingPanel isOpen={isSettingOpen} onClose={handleClosePopup} />
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center space-x-2 px-2 py-1 cursor-pointer bg-black/50 hover:bg-gray-800/50 rounded-full transition-all duration-200 border border-transparent hover:border-gray-600"
        >
          <Avatar
            src={`${avatar}`}
            name={username}
            alt="User Avatar"
            size={35}
            className="h-10 w-10 rounded-full"
          />

          <span className="text-gray-200 text-sm font-medium">
            {capitalizeFirst(username)}
          </span>

          <ChevronDown
            className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 mt-2 w-56 bg-gray-900 rounded-lg shadow-xl z-50 border border-gray-700 overflow-hidden"
            >
              <div className="p-1">
                <motion.button
                  whileHover={{ backgroundColor: "rgba(55, 65, 81, 0.5)" }}
                  onClick={() => {
                    navigate("/profile");
                    setIsOpen(false);
                  }}
                  className="flex items-center w-full px-4 py-2.5 text-sm text-gray-200 rounded-md"
                >
                  <User className="h-4 w-4 mr-3 text-blue-400" />
                  <span>Profile</span>
                </motion.button>

                <motion.button
                  whileHover={{ backgroundColor: "rgba(55, 65, 81, 0.5)" }}
                  onClick={() => {
                    handleOpenPopup();
                    setIsOpen(false);
                  }}
                  className="flex items-center w-full px-4 py-2.5 text-sm text-gray-200 rounded-md"
                >
                  <Settings className="h-4 w-4 mr-3 text-purple-400" />
                  <span>Settings</span>
                </motion.button>

                <div className="border-t border-gray-700/50 mx-3 my-1"></div>

                <motion.button
                  whileHover={{ backgroundColor: "rgba(55, 65, 81, 0.5)" }}
                  onClick={handleLogout}
                  className="flex items-center w-full px-4 py-2.5 text-sm text-red-400 rounded-md"
                >
                  <LogOut className="h-4 w-4 mr-3 text-red-400" />
                  <span>Sign out</span>
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
