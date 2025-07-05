import { PlusCircle, Zap, Gem, Coins } from "lucide-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const TokenCounter = () => {
  const [showPopup, setShowPopup] = useState(false);
  const navigate = useNavigate();
   const { user } = useSelector((state) => state.auth);
 

  return (
    <div className="relative">
      {/* Token Counter Button */}
      {user && user.subscription &&
      <button 
        onClick={() => setShowPopup(!showPopup)}
        className="flex items-center gap-1 md:gap-2 bg-gradient-to-r cursor-pointer from-yellow-100 to-yellow-50 dark:from-yellow-900/30 dark:to-yellow-800/20 px-2 md:px-3 py-1 md:py-1.5 text-sm rounded-full border border-yellow-200 dark:border-yellow-800/50 shadow-sm hover:shadow-md transition-all duration-200 group"
      >
        <div className="relative">
          <Coins className="w-5 h-5 text-yellow-500 dark:text-yellow-400" />
        </div>
        
        <span className="font-medium truncate max-w-10 md:max-w-16 text-xs md:text-base text-yellow-800 dark:text-yellow-200">
          {user?.subscription?.tokensAllocated - user?.subscription?.tokensUsed}
        </span>
        
        <PlusCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-300  transition-opacity" />
      </button>}
      

      {/* Popup */}
      {showPopup && (
        <div className="absolute -right-16 mt-2 w-64 bg-white dark:bg-zinc-950 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
          <div className="p-4">
            <div className="flex items-center gap-3 mb-4">
              <Coins className="w-6 h-6 text-yellow-500 dark:text-yellow-400" />
              <h3 className="font-semibold text-sm md:text-base text-gray-800 dark:text-white">Your Tokens</h3>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 text-sm md:text-base dark:text-gray-300">Available</span>
                <span className="font-medium text-sm md:text-base text-yellow-600 dark:text-yellow-400">
                  {user?.subscription.tokensAllocated - user?.subscription.tokensUsed}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-600 text-sm md:text-base dark:text-gray-300">Used this month</span>
                <span className="font-medium text-sm md:text-base text-gray-800 dark:text-gray-200">
                  {user?.subscription.tokensUsed}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-600 text-sm md:text-base dark:text-gray-300">Total allocation</span>
                <span className="font-medium text-sm md:text-base text-gray-800 dark:text-gray-200">
                  {user?.subscription.tokensAllocated}
                </span>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-start gap-2 mb-3">
                <Gem className="w-4 h-4 mt-0.5 text-purple-500 dark:text-purple-400 flex-shrink-0" />
                <p className="text-xs md:text-sm text-gray-600 dark:text-gray-300">
                  Upgrade to Premium for 5x more tokens and exclusive features!
                </p>
              </div>
              
              <button
                onClick={() => {
                navigate("/pricing")
                  setShowPopup(false);
                }}
                className="w-full bg-gradient-to-r  md:text-base from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4" />
                Upgrade Now
              </button>
            </div>
          </div>
          
          {/* Close button */}
          <button
            onClick={() => setShowPopup(false)}
            className="absolute top-2 right-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default TokenCounter;