// import AppSideBar from "../components/globalComponents/AppSideBar";
// import Navbar from "../components/globalComponents/Navbar";

// const Layout = ({ children }) => {
//   return (
//     <div className="app-container flex h-screen bg-gray-50 dark:bg-gray-900">
//       <AppSideBar />
//       <div className="content-wrapper flex-1 flex flex-col overflow-hidden">
//         <Navbar />
//         <main className="main-content scrollbar-custom dark:bg-black flex-1 overflow-y-auto scrollbar-custom">
//           {children}
//         </main>
//       </div>
//     </div>
//   );
// };

// export default Layout;
import { useRef } from "react";
// Corrected import paths based on a likely file structure
import Navbar from "../components/globalComponents/Navbar";
import AppSideBar from "../components/globalComponents/AppSideBar";

const Layout = ({ children }) => {
  // Create a ref for the main content area
  const mainContentRef = useRef(null);

  return (
    <div className="app-container flex h-screen bg-gray-50 dark:bg-gray-900">
      <AppSideBar/>
      <div className="content-wrapper flex-1 flex flex-col overflow-hidden">
        {/* Pass the ref as a prop to the Navbar */}
        <Navbar scrollContainerRef={mainContentRef} />
        <main
          // Attach the ref to the scrollable element
          ref={mainContentRef}
          className="main-content  scrollbar-custom dark:bg-black flex-1 overflow-y-auto scrollbar-custom"
        >
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;

