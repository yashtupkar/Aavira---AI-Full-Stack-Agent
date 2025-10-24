// import React, { useState, useEffect } from "react";

// const WebsitePreview = ({ url }) => {
//   const [isLoaded, setIsLoaded] = useState(false);
//   const [hasError, setHasError] = useState(false);
//   const [scale, setScale] = useState(0.25); // Scale factor for zooming out

//   // Format URL to ensure it has protocol
//   const formatUrl = (inputUrl) => {
//     if (!inputUrl) return "";
//     if (!inputUrl.startsWith("http")) {
//       return "https://" + inputUrl;
//     }
//     return inputUrl;
//   };

//   const formattedUrl = formatUrl(url);

//   // Extract domain name for display
//   const getDomainName = (fullUrl) => {
//     try {
//       const urlObj = new URL(fullUrl);
//       return urlObj.hostname.replace("www.", "");
//     } catch {
//       return fullUrl;
//     }
//   };

//   const domainName = getDomainName(formattedUrl);

//   useEffect(() => {
//     setIsLoaded(false);
//     setHasError(false);
//   }, [url]);

//   if (!url) {
//     return null;
//   }

//   return (
//     <div className="w-full my-4">
//       {/* Compact Preview Container - Full Width */}
//       <div className="border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 bg-white">
//         {/* Preview Header - Compact */}
//         <div className="flex items-center justify-between p-3 bg-gray-50 border-b border-gray-200">
//           <div className="flex items-center space-x-2 min-w-0 flex-1">
//             <div className="w-4 h-4 bg-blue-500 rounded flex-shrink-0"></div>
//             <span className="text-sm font-medium text-gray-700 truncate">
//               {domainName}
//             </span>
//           </div>
//           <a
//             href={formattedUrl}
//             target="_blank"
//             rel="noopener noreferrer"
//             className="text-xs text-blue-600 hover:text-blue-800 font-medium flex-shrink-0 ml-2"
//           >
//             Visit ↗
//           </a>
//         </div>

//         {/* Iframe Preview - Full width but small height with scaling */}
//         <div className="relative w-full h-46 bg-white overflow-hidden">
//           {!isLoaded && !hasError && (
//             <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
//               <div className="text-center">
//                 <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
//                 <p className="text-xs text-gray-500">Loading preview...</p>
//               </div>
//             </div>
//           )}

//           {hasError && (
//             <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
//               <div className="text-center">
//                 <div className="text-lg mb-1">🌐</div>
//                 <p className="text-xs text-gray-600 mb-2">
//                   Preview not available
//                 </p>
//                 <a
//                   href={formattedUrl}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="text-xs text-blue-600 hover:text-blue-800 font-medium"
//                 >
//                   Open website ↗
//                 </a>
//               </div>
//             </div>
//           )}

//           {/* Scaled iframe container */}
//           <div
//             className="w-full h-full origin-top-left"
//             style={{
//               transform: `scale(${scale})`,
//               transformOrigin: "top left",
//               width: `${100 / scale}%`,
//               height: `${100 / scale}%`,
//             }}
//           >
//             <iframe
//               src={formattedUrl}
//               title="Website Preview"
//               className="w-full h-full"
//               frameBorder="0"
//               sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
//               onLoad={() => setIsLoaded(true)}
//               onError={() => {
//                 setIsLoaded(true);
//                 setHasError(true);
//               }}
//               loading="lazy"
//             />
//           </div>
//         </div>

//         {/* URL Footer */}
//         <div className="px-3 py-2 bg-gray-50 border-t border-gray-200">
//           <p className="text-xs text-gray-500 truncate">{formattedUrl}</p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default WebsitePreview;

import React, { useState, useEffect } from "react";

const WebsitePreview = ({
  url,
  height = 180, // Default height (h-46 is approximately 184px)
  width = "100%",
  scale = 0.25,
  showFooter = true,
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Format URL to ensure it has protocol
  const formatUrl = (inputUrl) => {
    if (!inputUrl) return "";
    if (!inputUrl.startsWith("http")) {
      return "https://" + inputUrl;
    }
    return inputUrl;
  };

  const formattedUrl = formatUrl(url);

  // Extract domain name for display
  const getDomainName = (fullUrl) => {
    try {
      const urlObj = new URL(fullUrl);
      return urlObj.hostname.replace("www.", "");
    } catch {
      return fullUrl;
    }
  };

  const domainName = getDomainName(formattedUrl);

  useEffect(() => {
    setIsLoaded(false);
    setHasError(false);
  }, [url]);

  if (!url) {
    return null;
  }

  // Convert width prop to Tailwind class or inline style
  const getWidthClass = () => {
    if (width === "full") return "w-full";
    if (width === "screen") return "w-screen";
    return "";
  };

  const containerStyle = {
    width: getWidthClass() ? undefined : width,
  };

  const previewContainerStyle = {
    height: `${height}px`,
  };

  const iframeContainerStyle = {
    transform: `scale(${scale})`,
    transformOrigin: "top left",
    width: `${100 / scale}%`,
    height: `${height / scale}px`,
  };

  return (
    <div className={`my-4 ${getWidthClass()}`} style={containerStyle}>
      {/* Compact Preview Container */}
      <div className="border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 bg-white">
        {/* Preview Header - Compact */}
        <div className="flex items-center justify-between p-3 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center space-x-2 min-w-0 flex-1">
            <div className="w-4 h-4 bg-blue-500 rounded flex-shrink-0"></div>
            <span className="text-sm font-medium text-gray-700 truncate">
              {domainName}
            </span>
          </div>
          <a
            href={formattedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-600 hover:text-blue-800 font-medium flex-shrink-0 ml-2"
          >
            Visit ↗
          </a>
        </div>

        {/* Iframe Preview - Customizable height with scaling */}
        <div
          className="relative w-full bg-white overflow-hidden"
          style={previewContainerStyle}
        >
          {!isLoaded && !hasError && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
              <div className="text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
                <p className="text-xs text-gray-500">Loading preview...</p>
              </div>
            </div>
          )}

          {hasError && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
              <div className="text-center">
                <div className="text-lg mb-1">🌐</div>
                <p className="text-xs text-gray-600 mb-2">
                  Preview not available
                </p>
                <a
                  href={formattedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                >
                  Open website ↗
                </a>
              </div>
            </div>
          )}

          {/* Scaled iframe container */}
          <div
            className="w-full h-full origin-top-left"
            style={iframeContainerStyle}
          >
            <iframe
              src={formattedUrl}
              title="Website Preview"
              className="w-full h-full"
              frameBorder="0"
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
              onLoad={() => setIsLoaded(true)}
              onError={() => {
                setIsLoaded(true);
                setHasError(true);
              }}
              loading="lazy"
            />
          </div>
        </div>

        {/* URL Footer - Conditionally rendered */}
        {showFooter && (
          <div className="px-3 py-2 bg-gray-50 border-t border-gray-200">
            <p className="text-xs text-gray-500 truncate">{formattedUrl}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WebsitePreview;