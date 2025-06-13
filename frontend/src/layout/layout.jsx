import AppSideBar from "../components/globalComponents/AppSideBar";
import Navbar from "../components/globalComponents/Navbar";

const Layout = ({ children }) => {
  return (
    <div className="app-container flex h-screen bg-gray-50 dark:bg-gray-900">
      <AppSideBar />
      <div className="content-wrapper flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="main-content scrollbar-custom dark:bg-black flex-1 overflow-y-auto scrollbar-custom">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
