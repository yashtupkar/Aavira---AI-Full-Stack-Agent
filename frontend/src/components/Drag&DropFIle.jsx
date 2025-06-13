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