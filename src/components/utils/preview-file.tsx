// import {
//   Eye,
//   FileText,
//   Image as ImageIcon,
//   FileAudio,
//   FileVideo,
//   X,
// } from "lucide-react";
// import { useState } from "react";

// type FileInputType = string | string[] | null | undefined;

// interface PreviewFileListProps {
//   title?: string;
//   files: FileInputType;
// }

// // Helper function to normalize different file input types
// function normalizeFiles(
//   files: FileInputType,
// ): Array<{ name: string; url: string; type: string }> {
//   if (!files) return [];

//   // Handle single string
//   if (typeof files === "string") {
//     return [
//       {
//         name: getFileNameFromUrl(files),
//         url: files,
//         type: getFileTypeFromUrl(files),
//       },
//     ];
//   }

//   // Handle array of strings
//   if (Array.isArray(files)) {
//     return files.filter(Boolean).map((file) => ({
//       name: getFileNameFromUrl(file),
//       url: file,
//       type: getFileTypeFromUrl(file),
//     }));
//   }

//   return [];
// }

// // Helper to extract file name from URL
// function getFileNameFromUrl(url: string): string {
//   try {
//     const parts = url?.split("/");
//     return parts[parts.length - 1].split("?")[0];
//   } catch (e) {
//     console.error(e);
//     return "Document";
//   }
// }

// // Helper to determine file type from URL or extension
// function getFileTypeFromUrl(url: string): string {
//   const extension = url.toLowerCase().split(".").pop() || "";

//   if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(extension)) {
//     return "image";
//   } else if (["pdf"].includes(extension)) {
//     return "pdf";
//   } else if (["mp4", "webm", "mov", "avi"].includes(extension)) {
//     return "video";
//   } else if (["mp3", "wav", "ogg"].includes(extension)) {
//     return "audio";
//   } else {
//     return "other";
//   }
// }

// function FileIcon({ type }: { type: string }) {
//   switch (type) {
//     case "image":
//       return <ImageIcon className="text-blue-600" size={20} />;
//     case "pdf":
//       return <FileText className="text-red-600" size={20} />;
//     case "video":
//       return <FileVideo className="text-purple-600" size={20} />;
//     case "audio":
//       return <FileAudio className="text-green-600" size={20} />;
//     default:
//       return <FileText className="text-gray-600" size={20} />;
//   }
// }

// const PreviewFileList = ({ title, files }: PreviewFileListProps) => {
//   const [previewUrl, setPreviewUrl] = useState<string | null>(null);
//   const [previewType, setPreviewType] = useState<string | null>(null);

//   const normalizedFiles = normalizeFiles(files);

//   const handlePreviewClick = (url: string, type: string) => {
//     setPreviewUrl(url);
//     setPreviewType(type);
//   };

//   const handleClosePreview = () => {
//     setPreviewUrl(null);
//     setPreviewType(null);
//   };

//   if (normalizedFiles.length === 0) {
//     return null;
//   }

//   return (
//     <div className="my-4">
//       <h2 className="text-dark-green mb-4 text-lg font-medium">
//         {title || "Attached Documents"}
//       </h2>

//       {normalizedFiles.length === 0 ? (
//         <p className="text-sm text-gray-500">No documents attached</p>
//       ) : (
//         <ul className="flex flex-wrap gap-4">
//           {normalizedFiles.map((file, index) => (
//             <li
//               key={`${file.name}-${index}`}
//               className="flex w-fit items-center gap-3 rounded-md border border-gray-200 bg-gray-50 p-3 shadow-sm"
//             >
//               <FileIcon type={file.type} />
//               <span className="max-w-[20ch] truncate text-sm font-medium text-gray-800">
//                 {file.name}
//               </span>
//               <button
//                 type="button"
//                 className="bg-dark-green/10 ml-2 flex h-8 w-8 items-center justify-center rounded-full"
//                 onClick={() => handlePreviewClick(file.url, file.type)}
//                 aria-label="Preview file"
//               >
//                 <Eye size={16} className="text-dark-green" />
//               </button>
//             </li>
//           ))}
//         </ul>
//       )}

//       {previewUrl && (
//         <div
//           className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
//           onClick={handleClosePreview}
//         >
//           <div
//             className="relative max-h-[90vh] w-full max-w-4xl overflow-auto rounded-lg bg-white p-6"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <button
//               onClick={handleClosePreview}
//               className="absolute top-4 right-4 rounded-full bg-gray-200 p-2 transition-colors hover:bg-gray-300"
//               aria-label="Close preview"
//             >
//               <X size={20} />
//             </button>

//             <h3 className="mb-4 text-xl font-medium">
//               {getFileNameFromUrl(previewUrl)}
//             </h3>

//             <div className="mt-4">
//               {previewType === "image" && (
//                 <img
//                   src={previewUrl}
//                   alt="Document preview"
//                   className="mx-auto max-h-[70vh] min-h-52 max-w-full object-contain"
//                 />
//               )}
//               {previewType === "pdf" && (
//                 <iframe
//                   src={previewUrl}
//                   className="h-[70vh] w-full border-0"
//                   title="PDF Preview"
//                 />
//               )}
//               {previewType === "video" && (
//                 <video
//                   src={previewUrl}
//                   controls
//                   className="max-h-[70vh] w-full"
//                 >
//                   Your browser does not support the video tag.
//                 </video>
//               )}
//               {previewType === "audio" && (
//                 <div className="flex items-center justify-center py-8">
//                   <audio src={previewUrl} controls />
//                 </div>
//               )}
//               {!["image", "pdf", "video", "audio"].includes(
//                 previewType || "",
//               ) && (
//                 <div className="py-8 text-center">
//                   <p className="mb-4">
//                     No preview available for this file type.
//                   </p>
//                   <a
//                     href={previewUrl}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     className="bg-dark-green hover:bg-dark-green/80 rounded px-4 py-2 text-white transition-colors"
//                   >
//                     Download File
//                   </a>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default PreviewFileList;
import {
  Eye,
  FileText,
  Image as ImageIcon,
  FileAudio,
  FileVideo,
  X,
  Download,
} from "lucide-react";
import { useState, useEffect } from "react";

type FileInputType = string | string[] | null | undefined;

interface PreviewFileListProps {
  title?: string;
  files: FileInputType;
}

// Helper function to normalize different file input types
function normalizeFiles(
  files: FileInputType,
): Array<{ name: string; url: string; type: string }> {
  if (!files) return [];

  // Handle single string
  if (typeof files === "string") {
    return [
      {
        name: getFileNameFromUrl(files),
        url: files,
        type: getFileTypeFromUrl(files),
      },
    ];
  }

  // Handle array of strings
  if (Array.isArray(files)) {
    return files.filter(Boolean).map((file) => ({
      name: getFileNameFromUrl(file),
      url: file,
      type: getFileTypeFromUrl(file),
    }));
  }

  return [];
}

// Helper to extract file name from URL
function getFileNameFromUrl(url: string): string {
  try {
    const parts = url?.split("/");
    return parts[parts.length - 1].split("?")[0];
  } catch (e) {
    console.error(e);
    return "Document";
  }
}

// Helper to determine file type from URL or extension
function getFileTypeFromUrl(url: string): string {
  const extension = url.toLowerCase().split(".").pop() || "";

  if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(extension)) {
    return "image";
  } else if (["pdf"].includes(extension)) {
    return "pdf";
  } else if (["mp4", "webm", "mov", "avi"].includes(extension)) {
    return "video";
  } else if (["mp3", "wav", "ogg"].includes(extension)) {
    return "audio";
  } else {
    return "other";
  }
}

function FileIcon({ type }: { type: string }) {
  switch (type) {
    case "image":
      return <ImageIcon className="text-blue-600" size={20} />;
    case "pdf":
      return <FileText className="text-red-600" size={20} />;
    case "video":
      return <FileVideo className="text-purple-600" size={20} />;
    case "audio":
      return <FileAudio className="text-green-600" size={20} />;
    default:
      return <FileText className="text-gray-600" size={20} />;
  }
}

const PreviewFileList = ({ title, files }: PreviewFileListProps) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewType, setPreviewType] = useState<string | null>(null);
  const [useNativePdfViewer, setUseNativePdfViewer] = useState<boolean>(false);

  const normalizedFiles = normalizeFiles(files);

  // Detect mobile devices and browser PDF support
  useEffect(() => {
    const checkMobile = () => {
      const userAgent = navigator.userAgent.toLowerCase();
      const isMobileDevice =
        /android|webos|iphone|ipad|ipod|blackberry|windows phone/i.test(
          userAgent,
        );

      const isIOS = /iphone|ipad|ipod/.test(userAgent);

      const isAndroidChrome =
        /android/.test(userAgent) && /chrome/.test(userAgent);

      setUseNativePdfViewer(isIOS || (!isAndroidChrome && isMobileDevice));
    };

    checkMobile();
  }, []);

  const handlePreviewClick = (url: string, type: string) => {
    if (type === "pdf" && useNativePdfViewer) {
      window.open(url, "_blank");
      return;
    }

    setPreviewUrl(url);
    setPreviewType(type);
  };

  const handleClosePreview = () => {
    setPreviewUrl(null);
    setPreviewType(null);
  };

  if (normalizedFiles.length === 0) {
    return null;
  }

  return (
    <div className="my-4">
      <h2 className="text-dark-green mb-4 text-lg font-medium">
        {title || "Attached Documents"}
      </h2>

      {normalizedFiles.length === 0 ? (
        <p className="text-sm text-gray-500">No documents attached</p>
      ) : (
        <ul className="flex flex-wrap gap-4">
          {normalizedFiles.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex w-fit items-center gap-3 rounded-md border border-gray-200 bg-gray-50 p-3 shadow-sm"
            >
              <FileIcon type={file.type} />
              <span className="max-w-[20ch] truncate text-sm font-medium text-gray-800">
                {file.name}
              </span>
              <button
                type="button"
                className="bg-dark-green/10 ml-2 flex h-8 w-8 items-center justify-center rounded-full"
                onClick={() => handlePreviewClick(file.url, file.type)}
                aria-label="Preview file"
              >
                <Eye size={16} className="text-dark-green" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {previewUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
          onClick={handleClosePreview}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-4xl overflow-auto rounded-lg bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={handleClosePreview}
              className="absolute top-4 right-4 rounded-full bg-gray-200 p-2 transition-colors hover:bg-gray-300"
              aria-label="Close preview"
            >
              <X size={20} />
            </button>

            <h3 className="mb-4 text-xl font-medium">
              {getFileNameFromUrl(previewUrl)}
            </h3>

            <div className="mt-4">
              {previewType === "image" && (
                <img
                  src={previewUrl}
                  alt="Document preview"
                  className="mx-auto max-h-[70vh] min-h-52 max-w-full object-contain"
                />
              )}
              {previewType === "pdf" && (
                <div className="flex h-[70vh] w-full flex-col">
                  <object
                    data={previewUrl}
                    type="application/pdf"
                    className="h-full w-full"
                  >
                    <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-gray-100 p-8 text-center">
                      <p>Unable to display PDF directly.</p>
                      <a
                        href={previewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-dark-green hover:bg-dark-green/80 flex items-center gap-2 rounded px-4 py-2 text-white transition-colors"
                      >
                        <Download size={16} />
                        Open PDF
                      </a>
                    </div>
                  </object>
                </div>
              )}
              {previewType === "video" && (
                <video
                  src={previewUrl}
                  controls
                  className="max-h-[70vh] w-full"
                >
                  Your browser does not support the video tag.
                </video>
              )}
              {previewType === "audio" && (
                <div className="flex items-center justify-center py-8">
                  <audio src={previewUrl} controls />
                </div>
              )}
              {!["image", "pdf", "video", "audio"].includes(
                previewType || "",
              ) && (
                <div className="py-8 text-center">
                  <p className="mb-4">
                    No preview available for this file type.
                  </p>
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-dark-green hover:bg-dark-green/80 flex items-center gap-2 rounded px-4 py-2 text-white transition-colors"
                  >
                    <Download size={16} />
                    Download File
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PreviewFileList;
