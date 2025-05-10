import React, { useState, useRef, useEffect } from "react";
import { Settings, LogOut, User } from "lucide-react";
import { logout } from "../../redux/authSlice";
import { useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import SettingPanel from "./SettingPanel";
import { useNavigate } from "react-router-dom";
import Loader from "../components/Loader";

export function DropdownMenu({ username }) {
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

        toast.success("Sign Out Successfully");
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
          className="flex items-center space-x-2 px-3 py-2 cursor-pointer  hover:bg-gray-900 rounded-full gray-800 transition-colors "
        >
          <span className="text-gray-200 text-sm">
            {capitalizeFirst(username)}
          </span>

          <svg
            className={`h-4 w-4 text-gray-400 transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-black rounded-md shadow-lg py-1 z-50 border border-gray-700">
            <button
              onClick={() => {
                navigate("/profile");
                setIsOpen(false);
              }}
              className="flex cursor-pointer  items-center w-full px-4 py-2 text-sm text-gray-200 hover:bg-gray-700"
            >
              <User className="h-4 w-4 mr-3 text-gray-400" />
              Profile
            </button>
            <button
              onClick={() => {
                handleOpenPopup();
                setIsOpen(false);
              }}
              className="flex  cursor-pointer items-center w-full px-4 py-2 text-sm text-gray-200 hover:bg-gray-700"
            >
              <Settings className="h-4 w-4 mr-3 text-gray-400" />
              Settings
            </button>
            <hr className="my-1 border-gray-700" />
            <button
              onClick={handleLogout}
              className="flex cursor-pointer  items-center w-full px-4 py-2 text-sm text-red-400 hover:bg-gray-700"
            >
              <LogOut className="h-4 w-4 mr-3 text-red-400" />
              Sign out
            </button>
          </div>
        )}
      </div>
    </>
  );
}
