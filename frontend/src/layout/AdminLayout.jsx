import React, { useState } from "react";
import AdminSidebar from "../components/AdminComponents/AdminSideBar";
import AdminNavbar from "../components/AdminComponents/AdminNavbar";
import { Outlet, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Logo from "../components/globalComponents/Logo";

const AdminLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  
  // Check if the user is an admin
  if (!user || user.role !== "admin") {
 return (
   <div className="flex flex-col items-center justify-center h-screen bg-gray-100 dark:bg-black text-center p-6">
     <div className="max-w-md w-full">
       <div className="bg-white dark:bg-zinc-900 p-8 rounded-xl  transform hover:scale-105 transition-transform duration-300">
         <div className="mb-6 w-fit mx-auto">
           <Logo />
         </div>
         <h1 className="text-4xl font-extrabold text-zinc-800 dark:text-white mb-3">
           Access Denied
         </h1>
         <p className="text-zinc-700 dark:text-gray-300 mb-8">
           You do not have the necessary permissions to view this page. This
           area is restricted to administrators only.
         </p>
         <div
           onClick={() => {
             navigate("/");
           }}
           className="inline-block px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-300"
         >
           Go Back Home
         </div>
       </div>
     </div>
   </div>
 );  }





  return (
    <div className="flex h-screen fixed w-[100%] top-0 left-0 bg-gray-100 dark:bg-black">
      {/* Sidebar */}
      <AdminSidebar
        isOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Navbar */}
        <AdminNavbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        {/* Content area */}
        <main className="overflow-y-auto scrollbar-custom">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
