// import { useCallback, useEffect, useState } from "react";
// import { useDropzone } from "react-dropzone";
// import axios from "axios";
// import { AiOutlineCloudDownload } from "react-icons/ai";

// const DragDropFileUpload = ({
//   onFileUpload,
//   height = "80vh",
//   width = "24rem",
//   defaultImage,
// }) => {
//   const [selectedFile, setSelectedFile] = useState(null);
//   const [previewUrl, setPreviewUrl] = useState(defaultImage || null); // Initialize with defaultImage

//   // Update previewUrl when defaultImage changes
//   useEffect(() => {
//     if (defaultImage) {
//       setPreviewUrl(defaultImage);
//     }
//   }, [defaultImage]);

//   const apiURL = import.meta.env.VITE_BASE_URL;

//   const onDrop = useCallback(
//     async (acceptedFiles) => {
//       const file = acceptedFiles[0];
//       setSelectedFile(file);

//       // Generate preview URL for the selected image
//       const filePreviewUrl = URL.createObjectURL(file);
//       setPreviewUrl(filePreviewUrl);

//       const formData = new FormData();
//       formData.append("file", file);

//       try {
//         const res = await axios.post(`${apiURL}/upload`, formData, {
//           headers: { "Content-Type": "multipart/form-data" },
//         });

//         if (res.data.filePath) {
//           onFileUpload(res.data.filePath);
//         }
//       } catch (err) {
//         console.error("Upload error", err);
//       }
//     },
//     [onFileUpload]
//   );

//   const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

//   return (
//     <div
//       {...getRootProps()}
//       style={{ width, height }}
//       className="border-2 border-dashed rounded-xl border-gray-300 dark:border-gray-500 flex justify-center items-center cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition p-4"
//     >
//       <input {...getInputProps()} />
//       {previewUrl ? (
//         <div className="flex justify-center items-center w-full h-full">
//           <img
//             src={
//               previewUrl.startsWith("blob") || previewUrl.startsWith("http")
//                 ? previewUrl
//                 : `${apiUrl}/uploads/${previewUrl}` // Otherwise, prepend the base URL
//             }
//             alt="Preview"
//             className="object-contain w-full h-full"
//             onError={() => setPreviewUrl(null)} // Handle broken images
//           />
//         </div>
//       ) : isDragActive ? (
//         <p className="text-gray-600 dark:text-gray-400">
//           Drop the file here...
//         </p>
//       ) : (
//         <p className="text-gray-500 dark:text-gray-400 flex flex-col items-center">
//           <AiOutlineCloudDownload size={80} />
//           Drag & drop{" "}
//           <span>
//             or <span className="gradient-text"> Browse</span>
//           </span>
//         </p>
//       )}
//     </div>
//   );
// };

// export default DragDropFileUpload;

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { AiOutlineCloudDownload } from "react-icons/ai";

const DragDropFileUpload = ({ onFileUpload }) => {
  const onDrop = useCallback(
    (acceptedFiles) => {
      if (!acceptedFiles || acceptedFiles.length === 0) return;

      const file = acceptedFiles[0];
      // Pass the file object directly to the parent's handler
      onFileUpload(file);
    },
    [onFileUpload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    noClick: true,
  });

  return (
    <div {...getRootProps()} className="fixed inset-0 z-50 pointer-events-none">
      <input {...getInputProps()} className="pointer-events-auto" />

      {/* Only show the overlay when dragging */}
      {isDragActive && (
        <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center pointer-events-auto">
          <div className="bg-gray-800 p-6 rounded-lg shadow-xl border-2 border-dashed border-gray-600">
            <AiOutlineCloudDownload
              className="mx-auto text-blue-400 mb-4"
              size={80}
            />
            <p className="text-xl font-medium text-white">
              Drop your file here
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DragDropFileUpload;