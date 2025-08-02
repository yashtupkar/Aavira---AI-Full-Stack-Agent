import { FiMenu, FiSearch, FiBell, FiUser } from "react-icons/fi";
import { ThemeToggle } from "../globalComponents/ThemeTogler";
import { useSelector } from "react-redux";

const AdminNavbar = ({ toggleSidebar }) => {
  const { user } = useSelector((state) => state.auth);
  return (
    <header className="bg-zinc-50 dark:bg-zinc-900 shadow-sm border-b border-zinc-200 dark:border-zinc-800">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center">
          <button
            onClick={toggleSidebar}
            className="p-2 mr-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
          >
            <FiMenu className="text-lg" />
          </button>
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <input
              type="text"
              placeholder="Search..."
              className="pl-10 pr-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400 w-64 placeholder-zinc-400 dark:placeholder-zinc-500"
            />
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <button className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 relative text-zinc-600 dark:text-zinc-300">
            <FiBell className="text-lg" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          <ThemeToggle />

          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
              {user?.avatar ? (
                <img
                  src={user?.avatar}
                  alt={user?.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <FiUser className="text-zinc-600 dark:text-zinc-400" />
              )}
              
              
              <FiUser className="text-zinc-600 dark:text-zinc-400" />
            </div>
            <span className="font-medium hidden md:inline text-zinc-700 dark:text-zinc-200">
              {user?.name}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;
