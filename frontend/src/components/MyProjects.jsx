import { useState, useEffect } from "react";
import { Folder, ChevronRight, ChevronDown, MessageSquareWarning, MessageSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";

export default function MyProjects() {
      const navigate = useNavigate();
      const { user } = useSelector((state) => state.auth);
      const [chatHistory, setChatHistory] = useState([]);
      const apiURL = import.meta.env.VITE_BASE_URL;
      const [isLoading, setIsLoading] = useState(true);
    
      useEffect(() => {
        if (user?._id) {
          const fetchAllChats = async () => {
            try {
              const response = await axios.get(
                `${apiURL}/api/chatHistory/${user._id}`
              );
                setChatHistory(response.data);
                setIsLoading(false);
            } catch (error) {
              console.error("Error fetching chat history:", error);
            }
          };
          fetchAllChats();
        }
      }, [user, apiURL]);

      const isToday = (date) => {
        const today = new Date();
        const chatDate = new Date(date);
        return (
          today.getDate() === chatDate.getDate() &&
          today.getMonth() === chatDate.getMonth() &&
          today.getFullYear() === chatDate.getFullYear()
        );
      };

      const todayChats = chatHistory.filter(
        (chat) =>
          chat.messages?.length > 0 &&
          isToday(chat.messages[chat.messages.length - 1]?.timestamp)
      );

      const olderChats = chatHistory.filter(
        (chat) =>
          chat.messages?.length > 0 &&
          !isToday(chat.messages[chat.messages.length - 1]?.timestamp)
      );

  // Sample project data
 



  return (
    <div className="w-full  mx-auto p-6 bg-transparent rounded-lg shadow">
          <div className="space-y-3">
              
              {isLoading ? (
                  <div className="flex justify-center items-center py-20">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                  </div>
              ) : (
              <>
                  {
                      todayChats.length === 0 && olderChats.length === 0 ? (
                          <div className="flex flex-col items-center justify-center h-full text-gray-500">
                              <MessageSquareWarning size={32} className="mb-2" />
                              <p className="text-sm">No chats yet</p>
                          </div>
                      ) : (
                          <div className="space-y-4">
                              {todayChats.length > 0 && (
                                  <div className="space-y-2">
                                      <h3 className="text-gray-400 px-2">Recent Projects</h3>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                          {todayChats.reverse().map((chat) => (
                                              <div className="w-full rounded-lg bg-gray-900 hover:bg-gray-800 transition-colors border border-gray-700 shadow-md">
                                                  <button
                                                      key={chat._id}
                                                      onClick={() => {
                                                          navigate(`/workspace/${chat.sessionId}`);
                                                          setIsSidebarOpen(false);
                                                      }}
                                                      className="w-full cursor-pointer flex items-center justify-between p-3"
                                                  >
                                                      <div className="flex items-center gap-3">
                                                          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-900">
                                                              <Folder size={18} className="text-blue-400" />
                                                          </div>
                                                          <div className="flex flex-col items-start">
                                                              <span className="font-medium text-gray-200 text-sm truncate max-w-[160px]">
                                                                  {chat.messages.find((msg) => msg.role === "user")
                                                                      ?.content || "New Chat"}
                                                              </span>
                                                              <span className="text-xs text-gray-400">
                                                                  Chat • {new Date().toLocaleDateString()}
                                                              </span>
                                                          </div>
                                                      </div>
                                                      <div className="flex items-center gap-2">
                                                          <div className="flex -space-x-2">
                                                              <div className="w-6 h-6 rounded-full bg-gray-600 border-2 border-gray-800 flex items-center justify-center text-xs text-gray-300">
                                                                  U
                                                              </div>
                                                          </div>
                                                          <button
                                                              className="text-gray-400 hover:text-gray-200"
                                                              onClick={(e) => {
                                                                  e.stopPropagation(); /* Add your options menu logic here */
                                                              }}
                                                          >
                                                              <svg
                                                                  width="16"
                                                                  height="16"
                                                                  viewBox="0 0 16 16"
                                                                  fill="none"
                                                                  xmlns="http://www.w3.org/2000/svg"
                                                              >
                                                                  <path
                                                                      d="M8 3C8.55228 3 9 2.55228 9 2C9 1.44772 8.55228 1 8 1C7.44772 1 7 1.44772 7 2C7 2.55228 7.44772 3 8 3Z"
                                                                      fill="currentColor"
                                                                  />
                                                                  <path
                                                                      d="M8 9C8.55228 9 9 8.55228 9 8C9 7.44772 8.55228 7 8 7C7.44772 7 7 7.44772 7 8C7 8.55228 7.44772 9 8 9Z"
                                                                      fill="currentColor"
                                                                  />
                                                                  <path
                                                                      d="M8 15C8.55228 15 9 14.5523 9 14C9 13.4477 8.55228 13 8 13C7.44772 13 7 13.4477 7 14C7 14.5523 7.44772 15 8 15Z"
                                                                      fill="currentColor"
                                                                  />
                                                              </svg>
                                                          </button>
                                                      </div>
                                                  </button>
                                              </div>
                                          ))}
                                      </div>
                                  </div>
                              )}

                              {olderChats.length > 0 && (
                                  <div className="space-y-2">
                                      <h3 className="text-gray-400 px-2">Last 30 days</h3>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                          {olderChats.reverse().map((chat) => (
                                              <div className="w-full rounded-lg bg-gray-900 hover:bg-gray-800 transition-colors border border-gray-700 shadow-md">
                                                  <button
                                                      key={chat._id}
                                                      onClick={() => {
                                                          navigate(`/workspace/${chat.sessionId}`);
                                                          setIsSidebarOpen(false);
                                                      }}
                                                      className="w-full cursor-pointer flex items-center justify-between p-3"
                                                  >
                                                      <div className="flex items-center gap-3">
                                                          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-900">
                                                              <Folder size={18} className="text-blue-400" />
                                                          </div>
                                                          <div className="flex flex-col items-start">
                                                              <span className="font-medium text-gray-200 text-sm truncate max-w-[160px]">
                                                                  {chat.messages.find((msg) => msg.role === "user")
                                                                      ?.content || "New Chat"}
                                                              </span>
                                                              <span className="text-xs text-gray-400">
                                                                  Chat • {new Date().toLocaleDateString()}
                                                              </span>
                                                          </div>
                                                      </div>
                                                      <div className="flex items-center gap-2">
                                                          <div className="flex -space-x-2">
                                                              <div className="w-6 h-6 rounded-full bg-gray-600 border-2 border-gray-800 flex items-center justify-center text-xs text-gray-300">
                                                                  U
                                                              </div>
                                                          </div>
                                                          <button
                                                              className="text-gray-400 hover:text-gray-200"
                                                              onClick={(e) => {
                                                                  e.stopPropagation(); /* Add your options menu logic here */
                                                              }}
                                                          >
                                                              <svg
                                                                  width="16"
                                                                  height="16"
                                                                  viewBox="0 0 16 16"
                                                                  fill="none"
                                                                  xmlns="http://www.w3.org/2000/svg"
                                                              >
                                                                  <path
                                                                      d="M8 3C8.55228 3 9 2.55228 9 2C9 1.44772 8.55228 1 8 1C7.44772 1 7 1.44772 7 2C7 2.55228 7.44772 3 8 3Z"
                                                                      fill="currentColor"
                                                                  />
                                                                  <path
                                                                      d="M8 9C8.55228 9 9 8.55228 9 8C9 7.44772 8.55228 7 8 7C7.44772 7 7 7.44772 7 8C7 8.55228 7.44772 9 8 9Z"
                                                                      fill="currentColor"
                                                                  />
                                                                  <path
                                                                      d="M8 15C8.55228 15 9 14.5523 9 14C9 13.4477 8.55228 13 8 13C7.44772 13 7 13.4477 7 14C7 14.5523 7.44772 15 8 15Z"
                                                                      fill="currentColor"
                                                                  />
                                                              </svg>
                                                          </button>
                                                      </div>
                                                  </button>
                                              </div>
                                          ))}
                                      </div>
                                  </div>
                              )}
                          </div>
                      )
                  }</>)}
      </div>
    </div>
  );
}
