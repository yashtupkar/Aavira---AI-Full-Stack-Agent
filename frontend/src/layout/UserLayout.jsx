import React, { useState } from "react";

import { Outlet, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Logo from "../components/globalComponents/Logo";
import AppSideBar from "../components/globalComponents/AppSideBar";

const UserLayout = ({ children }) => {


  return (
    <div className="flex h-screen fixed w-full top-0 left-0 bg-gray-100 dark:bg-black">
      <AppSideBar
      />
      {/* Main content */}
        <div className="overflow-y-auto scrollbar-custom">
        {/* Content area */}
        <main className="flex-1 overflow-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default UserLayout;
