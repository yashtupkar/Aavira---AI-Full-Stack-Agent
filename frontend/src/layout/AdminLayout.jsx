import React, { useState } from "react";
import AdminSidebar from "../components/AdminComponents/AdminSideBar";
import AdminNavbar from "../components/AdminComponents/AdminNavbar";
import { Outlet } from "react-router-dom";

const AdminLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
  return (
    <div className="flex h-screen fixed w-[100%] top-0 left-0 bg-gray-100 dark:bg-black">
      {/* Sidebar */}
      <AdminSidebar
        isOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Navbar */}
        <AdminNavbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        {/* Content area */}
        <main className="p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
