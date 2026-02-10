import React, { useCallback, useEffect, useRef, useState, useMemo } from "react";
import Editor from "@monaco-editor/react";
import Terminal from "./Terminal";
import { boot } from "./Output";
import {
  Check,
  ChevronDown,
  ExternalLink,
  File,
  GitFork,
  LucideMousePointerClick,
  Maximize2,
  Minimize2,
  Monitor,
  RefreshCw,
  Smartphone,
  Tablet,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { IoFolderOpen, IoLogoHtml5 } from "react-icons/io5";
import { BsFiletypeJson, BsLightningFill } from "react-icons/bs";
import { MdOutlineTerminal } from "react-icons/md";
import { AiFillBuild } from "react-icons/ai";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { userData } from "../context/UserDetailContext";
import { useWorkspaceNav } from "../context/WorkspaceNavContext";
import baseFiles from "../utils/BaseFilesWebContainer";
import {
  FaCss3Alt,
  FaFile,
  FaFileAudio,
  FaFileCode,
  FaFileCsv,
  FaFileImage,
  FaFileLines,
  FaFilePdf,
  FaFileVideo,
  FaFileZipper,
  FaReact,
  FaSass,
} from "react-icons/fa6";
import { FaJsSquare } from "react-icons/fa";
import { RiTailwindCssFill } from "react-icons/ri";
import { SiMarkdown, SiTypescript, SiYaml } from "react-icons/si";
import VisualEditPanel from "../components/VisualEditPanel";

const initialFiles = {
  ...baseFiles,
};

const previewDevices = [
  {
    id: "responsive",
    label: "Responsive",
    width: "100%",
    height: "100%",
    type: "Desktop",
  },
  {
    id: "desktop-1440",
    label: "Desktop 1440",
    width: 1440,
    height: 900,
    type: "Desktop",
  },
  {
    id: "desktop-1280",
    label: "Desktop 1280",
    width: 1280,
    height: 720,
    type: "Desktop",
  },
  {
    id: "iphone-17",
    label: "iPhone 17",
    width: 402,
    height: 874,
    type: "Mobile",
  },
  {
    id: "iphone-17-pro",
    label: "iPhone 17 Pro",
    width: 402,
    height: 873,
    type: "Mobile",
  },
  {
    id: "iphone-16",
    label: "iPhone 16",
    width: 393,
    height: 852,
    type: "Mobile",
  },
  {
    id: "iphone-se",
    label: "iPhone SE",
    width: 375,
    height: 667,
    type: "Mobile",
  },
  {
    id: "pixel-10",
    label: "Pixel 10",
    width: 412,
    height: 915,
    type: "Mobile",
  },
  {
    id: "pixel-10-pro",
    label: "Pixel 10 Pro",
    width: 427,
    height: 952,
    type: "Mobile",
  },
  {
    id: "galaxy-25",
    label: "Galaxy 25",
    width: 360,
    height: 780,
    type: "Mobile",
  },
  {
    id: "galaxy-25-plus",
    label: "Galaxy 25+",
    width: 480,
    height: 1040,
    type: "Mobile",
  },
  { id: "ipad", label: "iPad", width: 820, height: 1180, type: "Tablet" },
  {
    id: "ipad-mini",
    label: "iPad Mini",
    width: 744,
    height: 1133,
    type: "Tablet",
  },
  {
    id: "ipad-air-11",
    label: "iPad Air 11",
    width: 820,
    height: 1180,
    type: "Tablet",
  },
  {
    id: "ipad-air-13",
    label: "iPad Air 13",
    width: 1024,
    height: 1366,
    type: "Tablet",
  },
];

const previewZoomLevels = [ 0.85, 1, 1.1, 1.25, 1.5];

// const DB_NAME = "wc-cache";
// const STORE_NAME = "npm-cache";

// const openDb = () =>
//   new Promise((resolve, reject) => {
//     const req = indexedDB.open(DB_NAME, 1);
//     req.onupgradeneeded = () => {
//       const db = req.result;
//       if (!db.objectStoreNames.contains(STORE_NAME)) {
//         db.createObjectStore(STORE_NAME);
//       }
//     };
//     req.onsuccess = () => resolve(req.result);
//     req.onerror = () => reject(req.error);
//   });

// const idbGet = async (key) => {
//   const db = await openDb();
//   return new Promise((resolve, reject) => {
//     const tx = db.transaction(STORE_NAME, "readonly");
//     const store = tx.objectStore(STORE_NAME);
//     const req = store.get(key);
//     req.onsuccess = () => resolve(req.result ?? null);
//     req.onerror = () => reject(req.error);
//     tx.oncomplete = () => db.close();
//   });
// };

// const idbPut = async (key, value) => {
//   const db = await openDb();
//   return new Promise((resolve, reject) => {
//     const tx = db.transaction(STORE_NAME, "readwrite");
//     const store = tx.objectStore(STORE_NAME);
//     const req = store.put(value, key);
//     req.onsuccess = () => resolve();
//     req.onerror = () => reject(req.error);
//     tx.oncomplete = () => db.close();
//   });
// };

// const idbDelete = async (key) => {
//   const db = await openDb();
//   return new Promise((resolve, reject) => {
//     const tx = db.transaction(STORE_NAME, "readwrite");
//     const store = tx.objectStore(STORE_NAME);
//     const req = store.delete(key);
//     req.onsuccess = () => resolve();
//     req.onerror = () => reject(req.error);
//     tx.oncomplete = () => db.close();
//   });
// };

// Global WebContainer boot promise to prevent multiple boots
let webcontainerPromise = null;

const FileIcon = ({ path }) => {
  const lower = path.toLowerCase();
  if (lower.includes("tailwind.config"))
    return <RiTailwindCssFill size={14} className="text-teal-400" />;
  if (lower.includes("vite.config"))
    return <BsLightningFill size={14} className="text-orange-400" />;
  if (lower.endsWith(".tsx"))
    return <FaReact size={14} className="text-cyan-400" />;
  if (lower.endsWith(".ts"))
    return <SiTypescript size={14} className="text-blue-400" />;
  if (lower.endsWith(".jsx"))
    return <FaReact size={14} className="text-cyan-400" />;
  if (lower.endsWith(".js"))
    return <FaJsSquare size={14} className="text-yellow-400" />;
  if (lower.endsWith(".json"))
    return <BsFiletypeJson size={14} className="text-emerald-400" />;
  if (lower.endsWith(".html") || lower.endsWith(".htm"))
    return <IoLogoHtml5 size={14} className="text-orange-500" />;
  if (lower.endsWith(".css"))
    return <FaCss3Alt size={14} className="text-blue-400" />;
  if (lower.endsWith(".scss") || lower.endsWith(".sass"))
    return <FaSass size={14} className="text-pink-400" />;
  if (lower.endsWith(".md") || lower.endsWith(".markdown"))
    return <SiMarkdown size={14} className="text-violet-400" />;
  if (lower.endsWith(".yml") || lower.endsWith(".yaml"))
    return <SiYaml size={14} className="text-red-400" />;
  if (
    lower.endsWith(".png") ||
    lower.endsWith(".jpg") ||
    lower.endsWith(".jpeg") ||
    lower.endsWith(".gif") ||
    lower.endsWith(".svg") ||
    lower.endsWith(".webp") ||
    lower.endsWith(".ico")
  )
    return <FaFileImage size={14} className="text-fuchsia-400" />;
  if (
    lower.endsWith(".mp3") ||
    lower.endsWith(".wav") ||
    lower.endsWith(".ogg")
  )
    return <FaFileAudio size={14} className="text-emerald-400" />;
  if (
    lower.endsWith(".mp4") ||
    lower.endsWith(".webm") ||
    lower.endsWith(".mov")
  )
    return <FaFileVideo size={14} className="text-purple-400" />;
  if (lower.endsWith(".zip") || lower.endsWith(".tar") || lower.endsWith(".gz"))
    return <FaFileZipper size={14} className="text-amber-400" />;
  if (lower.endsWith(".pdf"))
    return <FaFilePdf size={14} className="text-red-500" />;
  if (lower.endsWith(".csv"))
    return <FaFileCsv size={14} className="text-green-400" />;
  if (
    lower.endsWith(".txt") ||
    lower.endsWith(".log") ||
    lower.endsWith(".lock")
  )
    return <FaFileLines size={14} className="text-zinc-400" />;
  if (/(^|\/)\.env(\.|$)/.test(lower))
    return <FaFileCode size={14} className="text-orange-300" />;
  return <FaFile size={14} className="text-zinc-400" />;
};

export default function WebContainerPlayground({
  showPreview: showPreviewOverride,
}) {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const workspaceNav = useWorkspaceNav();

  useEffect(() => {
    // WebContainers require Cross-Origin Isolation.
    // If not isolated, don't force a reload (may cause infinite loops).
    // Instead warn and let the developer fix server COOP/COEP headers.
    if (!window.crossOriginIsolated) {
      console.warn(
        "Cross-origin isolation not enabled. Ensure the server sets COOP/COEP headers to use WebContainers.",
      );
    }
  }, []);

  const { userDetails, refetchUser } = userData();
  const [wc, setWc] = useState(null);
  const [selectedFile, setSelectedFile] = useState("App.jsx");
  const [files, setFiles] = useState(initialFiles);
  const [isBooting, setIsBooting] = useState(true);
  const [serverUrl, setServerUrl] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewInput, setPreviewInput] = useState("");
  const [previewViewport, setPreviewViewport] = useState("Desktop");
  const [selectedDeviceId, setSelectedDeviceId] = useState("responsive");
  const [previewZoom, setPreviewZoom] = useState(1);
  const [isDeviceMenuOpen, setIsDeviceMenuOpen] = useState(false);
  const [isPreviewMaximized, setIsPreviewMaximized] = useState(false);
    const [explorerPaths, setExplorerPaths] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [openFiles, setOpenFiles] = useState(["App.jsx"]);
  const tabsRef = useRef(null);

  const initialVisualState = {
    visualEditEnabled: false,
    visualHoverRect: null,
    visualHoverMeta: null,
    visualSelectedRect: null,
    visualSelectedMeta: null,
    visualTextValue: "",
    visualFontSizeValue: "",
    visualFontWeightValue: "",
    visualLineHeightValue: "",
    visualTextAlignValue: "",
    visualColorValue: "",
    visualBackgroundValue: "",
    visualWidthValue: "",
    visualHeightValue: "",
    visualBorderRadiusValue: "",
    visualBorderWidthValue: "",
    visualBorderColorValue: "",
    visualPaddingTopValue: "",
    visualPaddingRightValue: "",
    visualPaddingBottomValue: "",
    visualPaddingLeftValue: "",
    visualMarginTopValue: "",
    visualMarginRightValue: "",
    visualMarginBottomValue: "",
    visualMarginLeftValue: "",
  };

  const getFilteredPaths = useCallback(() => {
    const basePaths = explorerPaths && explorerPaths.length ? explorerPaths : Object.keys(files);
    if (!searchQuery.trim()) {
      return basePaths;
    }
    const query = searchQuery.toLowerCase();
    return basePaths.filter((path) => path.toLowerCase().includes(query));
  }, [searchQuery, files, explorerPaths]);

  function visualReducer(state, action) {
    switch (action.type) {
      case "set":
        return { ...state, [action.key]: action.value };
      case "setMany":
        return { ...state, ...(action.payload || {}) };
      case "resetSelection":
        return {
          ...state,
          visualHoverRect: null,
          visualHoverMeta: null,
          visualSelectedRect: null,
          visualSelectedMeta: null,
        };
      default:
        return state;
    }
  }

  const [visualState, dispatchVisual] = React.useReducer(
    visualReducer,
    initialVisualState,
  );
  const [popupPosition, setPopupPosition] = useState(null);
  const [isPopupDragging, setIsPopupDragging] = useState(false);
  const iframeRef = useRef(null);
  const previewFrameWrapperRef = useRef(null);
  const previewContainerRef = useRef(null);
  const popupRef = useRef(null);
  const popupDragOffset = useRef({ x: 0, y: 0 });
  const wcRef = useRef(null);
  const serverReadyHandlerRef = useRef(null);
  const writeTimeoutRef = useRef(null);
  const WRITE_DEBOUNCE_MS = 500;
  const deviceMenuRef = useRef(null);
  const deviceButtonRef = useRef(null);
  const hasInitialized = useRef(false);
  const [expandedDirs, setExpandedDirs] = useState({});
  const [activeTerminal, setActiveTerminal] = useState("dev");
  const [sidebarWidth, setSidebarWidth] = useState(224);
  const [terminalHeight, setTerminalHeight] = useState(190);
  const isResizingSidebar = useRef(false);
  const isResizingTerminal = useRef(false);
  const resizeStartX = useRef(0);
  const resizeStartY = useRef(0);
  const resizeStartWidth = useRef(0);
  const resizeStartHeight = useRef(0);
  const mainColumnRef = useRef(null);
  const terminals = [
    {
      id: "dev",
      label: "Dev",
      initialCommand: "npm install && npm run dev",
      icon: <MdOutlineTerminal size={16} />,
    },
    {
      id: "build",
      label: "Build Output",
      initialCommand: "npm run build",
      icon: <AiFillBuild size={16} />,
    },
    {
      id: "terminal-1",
      label: "Terminal 1",
      icon: <MdOutlineTerminal size={16} />,
    },
    {
      id: "terminal-2",
      label: "Terminal 2",
      icon: <MdOutlineTerminal size={16} />,
    },
  ];

  useEffect(() => {
    if (!user?._id) {
      return;
    }

    if (!userDetails && refetchUser) {
      refetchUser();
    }
  }, [user?._id, userDetails, refetchUser]);

  useEffect(() => {
    if (typeof showPreviewOverride === "boolean") {
      setShowPreview(showPreviewOverride);
    }
  }, [showPreviewOverride]);

  useEffect(() => {
    if (serverUrl) {
      setPreviewUrl((prev) => (prev ? prev : serverUrl));
      setPreviewInput((prev) => (prev ? prev : "/"));
    }
  }, [serverUrl]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const fullscreenElement =
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement;
      setIsPreviewMaximized(fullscreenElement === previewContainerRef.current);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange,
      );
      document.removeEventListener(
        "mozfullscreenchange",
        handleFullscreenChange,
      );
      document.removeEventListener(
        "MSFullscreenChange",
        handleFullscreenChange,
      );
    };
  }, []);

  useEffect(() => {
    // Prevent double initialization in Strict Mode
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    const init = async () => {
      try {
        const instance = await boot();
        await instance.mount(initialFiles);
        const indexPath = "index.html";
        try {
          const rawIndex = await instance.fs.readFile(indexPath, "utf-8");
          if (!rawIndex.includes("__DEVPLEX_VISUAL_EDIT__")) {
            const bridgeScript = `<script>(function(){if(window.__DEVPLEX_VISUAL_EDIT__){return;}var state={enabled:false,selected:null,hoverEl:null};window.__DEVPLEX_VISUAL_EDIT__=state;var send=function(type,payload){if(window.parent){window.parent.postMessage({type:type,payload:payload},"*");}};var isTextEditable=function(el){if(!el){return false;}var tag=el.tagName;var allowTags={P:true,SPAN:true,H1:true,H2:true,H3:true,H4:true,H5:true,H6:true,BUTTON:true,LABEL:true,LI:true,TD:true,TH:true,A:true,SMALL:true,EM:true,STRONG:true};return !!allowTags[tag];};var extract=function(el){if(!el){return null;}var rect=el.getBoundingClientRect();var styles=window.getComputedStyle(el);return{tag:el.tagName,text:el.textContent||"",textEditable:isTextEditable(el),rect:{x:rect.x,y:rect.y,width:rect.width,height:rect.height},styles:{fontSize:styles.fontSize,fontWeight:styles.fontWeight,color:styles.color,backgroundColor:styles.backgroundColor,lineHeight:styles.lineHeight,textAlign:styles.textAlign,width:styles.width,height:styles.height,borderRadius:styles.borderRadius,borderWidth:styles.borderWidth,borderColor:styles.borderColor,paddingTop:styles.paddingTop,paddingRight:styles.paddingRight,paddingBottom:styles.paddingBottom,paddingLeft:styles.paddingLeft,marginTop:styles.marginTop,marginRight:styles.marginRight,marginBottom:styles.marginBottom,marginLeft:styles.marginLeft}};};var rafId=0;var handleMove=function(e){if(!state.enabled){return;}if(rafId){return;}rafId=requestAnimationFrame(function(){rafId=0;var el=document.elementFromPoint(e.clientX,e.clientY);if(!el||el===document.body||el===document.documentElement){return;}state.hoverEl=el;send("devplex:visual/hover",extract(el));});};var handleClick=function(e){if(!state.enabled){return;}var el=document.elementFromPoint(e.clientX,e.clientY);if(!el||el===document.body||el===document.documentElement){return;}e.preventDefault();e.stopPropagation();state.selected=el;send("devplex:visual/select",extract(el));};var handleScroll=function(e){if(!state.enabled){return;}if(state.selected){try{send("devplex:visual/select",extract(state.selected));}catch(e){}}};var enable=function(){if(state.enabled){return;}state.enabled=true;document.addEventListener("mousemove",handleMove,true);document.addEventListener("click",handleClick,true);document.addEventListener("scroll",handleScroll,true);};var disable=function(){state.enabled=false;document.removeEventListener("mousemove",handleMove,true);document.removeEventListener("click",handleClick,true);document.removeEventListener("scroll",handleScroll,true);};var updateSelected=function(payload){if(!state.selected){return;}if(payload.text!==undefined){state.selected.textContent=payload.text;}if(payload.style&&typeof payload.style==="object"){Object.keys(payload.style).forEach(function(key){state.selected.style[key]=payload.style[key];});}send("devplex:visual/select",extract(state.selected));};var onMessage=function(event){var data=event&&event.data;if(!data||typeof data!=="object"){return;}if(data.type==="devplex:visual/enable"){enable();return;}if(data.type==="devplex:visual/disable"){disable();return;}if(data.type==="devplex:visual/update"){updateSelected(data.payload||{});return;}if(data.type==="devplex:visual/ping"){send("devplex:visual/pong",{ready:true});return;}if(data.type==="devplex:visual/request-selection"){try{if(state.selected){send("devplex:visual/select",extract(state.selected));}else{send("devplex:visual/select",null);}}catch(e){}return;}};window.addEventListener("message",onMessage);})();</script>`;
            const nextIndex = rawIndex.includes("</body>")
              ? rawIndex.replace("</body>", `${bridgeScript}</body>`)
              : `${rawIndex}${bridgeScript}`;
            await instance.fs.writeFile(indexPath, nextIndex);
            setFiles((prev) => ({
              ...prev,
              [indexPath]: {
                file: {
                  contents: nextIndex,
                },
              },
            }));
          }
        } catch {}
        setWc(instance);
        wcRef.current = instance;

        await refreshExplorer(instance);

        const handler = (port, url) => {
          console.log("Server ready at:", url);
          setServerUrl(url);
          setIsBooting(false);
          setShowPreview(true);
          if (workspaceNav?.setActiveTab) {
            workspaceNav.setActiveTab("preview");
          }
        };
        serverReadyHandlerRef.current = handler;
        if (typeof instance.on === "function") {
          instance.on("server-ready", handler);
        }
      } catch (error) {
        console.error("Init error:", error);
        setIsBooting(false);
      }
    };

    init();
    return () => {
      try {
        if (wcRef.current && serverReadyHandlerRef.current && typeof wcRef.current.off === "function") {
          wcRef.current.off("server-ready", serverReadyHandlerRef.current);
        }
      } catch (e) {
        // ignore
      }
      if (writeTimeoutRef.current) {
        clearTimeout(writeTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // Cleanup: remove server-ready handler and clear pending write timeouts
    return () => {
      try {
        if (wcRef.current && serverReadyHandlerRef.current && typeof wcRef.current.off === "function") {
          wcRef.current.off("server-ready", serverReadyHandlerRef.current);
        }
      } catch (e) {
        // ignore cleanup errors
      }
      if (writeTimeoutRef.current) {
        clearTimeout(writeTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isResizingSidebar.current) {
        const nextWidth = Math.max(
          180,
          Math.min(
            420,
            resizeStartWidth.current + (e.clientX - resizeStartX.current),
          ),
        );
        setSidebarWidth(nextWidth);
      }
      if (isResizingTerminal.current) {
        const rect = mainColumnRef.current?.getBoundingClientRect();
        if (rect) {
          const minTerminalHeight = 120;
          const minEditorHeight = 220;
          const maxHeight = Math.max(
            minTerminalHeight,
            rect.height - minEditorHeight,
          );
          const nextHeight = Math.max(
            minTerminalHeight,
            Math.min(maxHeight, rect.bottom - e.clientY),
          );
          setTerminalHeight(nextHeight);
        }
      }
    };

    const handleMouseUp = () => {
      if (isResizingSidebar.current || isResizingTerminal.current) {
        isResizingSidebar.current = false;
        isResizingTerminal.current = false;
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const rect = mainColumnRef.current?.getBoundingClientRect();
      if (!rect) return;
      const minTerminalHeight = 120;
      const minEditorHeight = 220;
      const maxHeight = Math.max(
        minTerminalHeight,
        rect.height - minEditorHeight,
      );
      setTerminalHeight((prev) => Math.min(prev, maxHeight));
    };

    window.addEventListener("resize", handleResize);
    handleResize();
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    const fallbackDevice =
      previewViewport === "Mobile"
        ? "iphone-17"
        : previewViewport === "Tablet"
          ? "ipad"
          : "responsive";
    setSelectedDeviceId((prev) => {
      const current = previewDevices.find((device) => device.id === prev);
      if (!current) return fallbackDevice;
      if (previewViewport === "Desktop" && current.type === "Desktop") {
        return prev;
      }
      if (previewViewport === current.type) return prev;
      return fallbackDevice;
    });
  }, [previewViewport]);

  useEffect(() => {
    if (!isDeviceMenuOpen) return;
    const handleClick = (event) => {
      if (deviceMenuRef.current?.contains(event.target)) return;
      if (deviceButtonRef.current?.contains(event.target)) return;
      setIsDeviceMenuOpen(false);
    };
    window.addEventListener("mousedown", handleClick);
    return () => {
      window.removeEventListener("mousedown", handleClick);
    };
  }, [isDeviceMenuOpen]);

  const handleSelectFile = async (path) => {
    setSelectedFile(path);
    setOpenFiles((prev) => {
      if (!prev.includes(path)) {
        const next = [...prev, path];
        // after state update, scroll the tab into view
        setTimeout(() => {
          try {
            const container = tabsRef.current;
            const el = container?.querySelector(`[data-file="${CSS.escape(path)}"]`);
            if (el && typeof el.scrollIntoView === "function") {
              el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
            }
          } catch (e) {
            // ignore
          }
        }, 80);
        return next;
      }
      // already open -> ensure it's visible
      setTimeout(() => {
        try {
          const container = tabsRef.current;
          const el = container?.querySelector(`[data-file="${CSS.escape(path)}"]`);
          if (el && typeof el.scrollIntoView === "function") {
            el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
          }
        } catch (e) {}
      }, 40);
      return prev;
    });
    if (!files[path]) {
      try {
        const content = await wc.fs.readFile(path, "utf-8");
        const value =
          typeof content === "string"
            ? content
            : new TextDecoder().decode(content);
        setFiles((prev) => ({
          ...prev,
          [path]: { file: { contents: value } },
        }));
      } catch {}
    }
  };

  const handleCloseFile = (path) => {
    setOpenFiles((prev) => prev.filter((f) => f !== path));
    if (selectedFile === path) {
      const remaining = openFiles.filter((f) => f !== path);
      if (remaining.length > 0) {
        setSelectedFile(remaining[remaining.length - 1]);
      }
    }
  };

  const handleCodeChange = async (value) => {
    if (!wc || value === undefined) return;

    setFiles((prev) => ({
      ...prev,
      [selectedFile]: {
        file: {
          contents: value,
        },
      },
    }));

    // Debounce writes to avoid high I/O on every keystroke
    try {
      if (writeTimeoutRef.current) clearTimeout(writeTimeoutRef.current);
      writeTimeoutRef.current = setTimeout(async () => {
        try {
          await wc.fs.writeFile(selectedFile, value);
        } catch (error) {
          console.error(`Error writing file: ${error?.message}`);
        }
      }, WRITE_DEBOUNCE_MS);
    } catch (error) {
      console.error(`Error scheduling file write: ${error?.message}`);
    }
  };

  useEffect(() => {
    if (!selectedFile) return;
    try {
      const container = tabsRef.current;
      const el = container?.querySelector(`[data-file="${CSS.escape(selectedFile)}"]`);
      if (el && typeof el.scrollIntoView === "function") {
        el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    } catch (e) {
      // ignore
    }
  }, [selectedFile]);

  const handleSidebarResizeStart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    isResizingSidebar.current = true;
    resizeStartX.current = e.clientX;
    resizeStartWidth.current = sidebarWidth;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  };

  const handleTerminalResizeStart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    isResizingTerminal.current = true;
    resizeStartY.current = e.clientY;
    resizeStartHeight.current = terminalHeight;
    document.body.style.cursor = "row-resize";
    document.body.style.userSelect = "none";
  };

  const handlePreviewNavigate = useCallback(() => {
    const rawInput = (previewInput || "").trim();
    const baseUrl = (() => {
      try {
        const target = previewUrl || serverUrl;
        if (!target) return "";
        const url = new URL(target);
        return `${url.protocol}//${url.host}`;
      } catch {
        return "";
      }
    })();
    const nextUrl = /^https?:\/\//i.test(rawInput)
      ? rawInput
      : baseUrl
        ? `${baseUrl}${rawInput.startsWith("/") ? rawInput : `/${rawInput}`}`
        : rawInput || serverUrl;
    if (!nextUrl) return;
    setPreviewUrl(nextUrl);
    if (iframeRef.current) {
      iframeRef.current.src = nextUrl;
    }
  }, [previewInput, previewUrl, serverUrl]);

  const handlePreviewRefresh = useCallback(() => {
    const targetUrl = (previewUrl || serverUrl || "").trim();
    if (!targetUrl) return;
    if (iframeRef.current) {
      iframeRef.current.src = targetUrl;
    }
  }, [previewUrl, serverUrl]);

  useEffect(() => {
    const target = previewUrl || serverUrl;
    if (!target) return;
    try {
      const url = new URL(target);
      const nextPath = `${url.pathname}${url.search}${url.hash}` || "/";
      setPreviewInput(nextPath);
    } catch {
      setPreviewInput(target.startsWith("/") ? target : `/${target}`);
    }
  }, [previewUrl, serverUrl]);

  const handlePreviewOpen = useCallback(() => {
    const targetUrl = (previewUrl || serverUrl || "").trim();
    if (targetUrl) {
      window.open(targetUrl, "_blank");
    }
  }, [previewUrl, serverUrl]);

  const handlePreviewFullscreenToggle = useCallback(async () => {
    const container = previewContainerRef.current;
    const fullscreenElement =
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement;

    if (fullscreenElement) {
      const exit =
        document.exitFullscreen ||
        document.webkitExitFullscreen ||
        document.mozCancelFullScreen ||
        document.msExitFullscreen;
      if (exit) {
        await exit.call(document);
      } else {
        setIsPreviewMaximized(false);
      }
      return;
    }

    if (!container) {
      setIsPreviewMaximized((prev) => !prev);
      return;
    }

    const request =
      container.requestFullscreen ||
      container.webkitRequestFullscreen ||
      container.mozRequestFullScreen ||
      container.msRequestFullscreen;

    if (request) {
      try {
        await request.call(container);
        setIsPreviewMaximized(true);
      } catch {
        setIsPreviewMaximized((prev) => !prev);
      }
    } else {
      setIsPreviewMaximized((prev) => !prev);
    }
  }, []);

  const getPreviewOrigin = useCallback(() => {
    const target = previewUrl || serverUrl;
    if (!target) return "";
    try {
      return new URL(target).origin;
    } catch {
      return "";
    }
  }, [previewUrl, serverUrl]);

  const postPreviewMessage = useCallback(
    (type, payload) => {
      const frame = iframeRef.current;
      if (!frame || !frame.contentWindow) return;
      const origin = getPreviewOrigin() || "*";
      try {
        frame.contentWindow.postMessage({ type, payload }, origin);
      } catch (err) {
        // fallback to wildcard if posting with origin fails
        try {
          frame.contentWindow.postMessage({ type, payload }, "*");
        } catch (e) {
          console.error("postMessage failed:", e);
        }
      }
    },
    [getPreviewOrigin],
  );

  const normalizeLengthValue = useCallback((raw) => {
    if (raw === undefined || raw === null) return "";
    const trimmed = String(raw).trim();
    if (!trimmed) return "";
    if (/^auto$/i.test(trimmed)) return "auto";
    if (/%$/.test(trimmed)) return trimmed;
    if (/px$|em$|rem$|vh$|vw$/.test(trimmed)) return trimmed;
    const num = parseFloat(trimmed);
    if (Number.isNaN(num)) return "";
    return `${num}px`;
  }, []);

  const normalizeLineHeightValue = useCallback((raw) => {
    if (raw === undefined || raw === null) return "";
    const trimmed = String(raw).trim();
    if (!trimmed) return "";
    if (/%$/.test(trimmed) || /px$|em$|rem$/.test(trimmed)) return trimmed;
    const num = parseFloat(trimmed);
    if (Number.isNaN(num)) return "";
    return String(num);
  }, []);

  const extractNumberValue = useCallback((value) => {
    const num = parseFloat(value);
    return Number.isNaN(num) ? "" : String(num);
  }, []);

  const applyStyleValue = useCallback(
    (key, rawValue, options = {}) => {
      if (!visualState.visualSelectedRect) return;
      const { unitType = "length" } = options;
      let value = "";
      if (unitType === "lineHeight") {
        value = normalizeLineHeightValue(rawValue);
      } else if (unitType === "length") {
        value = normalizeLengthValue(rawValue);
      } else {
        value = String(rawValue ?? "").trim();
      }
      if (!value) return;
      postPreviewMessage("devplex:visual/update", {
        style: { [key]: value },
      });
    },
    [normalizeLengthValue, normalizeLineHeightValue, postPreviewMessage, visualState.visualSelectedRect],
  );

  const handleVisualTextApply = useCallback(() => {
    if (!visualState.visualSelectedRect) return;
    postPreviewMessage("devplex:visual/update", {
      text: visualState.visualTextValue,
    });
  }, [postPreviewMessage, visualState.visualSelectedRect, visualState.visualTextValue]);

  const handleVisualFontSizeApply = useCallback(() => {
    applyStyleValue("fontSize", visualState.visualFontSizeValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualState.visualFontSizeValue]);

  const handleVisualFontWeightApply = useCallback(() => {
    applyStyleValue("fontWeight", visualState.visualFontWeightValue, {
      unitType: "raw",
    });
  }, [applyStyleValue, visualState.visualFontWeightValue]);

  const handleVisualLineHeightApply = useCallback(() => {
    applyStyleValue("lineHeight", visualState.visualLineHeightValue, {
      unitType: "lineHeight",
    });
  }, [applyStyleValue, visualState.visualLineHeightValue]);

  const handleVisualTextAlignApply = useCallback(() => {
    applyStyleValue("textAlign", visualState.visualTextAlignValue, {
      unitType: "raw",
    });
  }, [applyStyleValue, visualState.visualTextAlignValue]);

  const handleVisualColorApply = useCallback(() => {
    applyStyleValue("color", visualState.visualColorValue, { unitType: "raw" });
  }, [applyStyleValue, visualState.visualColorValue]);

  const handleVisualBackgroundApply = useCallback(() => {
    applyStyleValue("backgroundColor", visualState.visualBackgroundValue, {
      unitType: "raw",
    });
  }, [applyStyleValue, visualState.visualBackgroundValue]);

  const handleVisualWidthApply = useCallback(() => {
    applyStyleValue("width", visualState.visualWidthValue, { unitType: "length" });
  }, [applyStyleValue, visualState.visualWidthValue]);

  const handleVisualHeightApply = useCallback(() => {
    applyStyleValue("height", visualState.visualHeightValue, { unitType: "length" });
  }, [applyStyleValue, visualState.visualHeightValue]);

  const handleVisualBorderRadiusApply = useCallback(() => {
    applyStyleValue("borderRadius", visualState.visualBorderRadiusValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualState.visualBorderRadiusValue]);

  const handleVisualBorderWidthApply = useCallback(() => {
    applyStyleValue("borderWidth", visualState.visualBorderWidthValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualState.visualBorderWidthValue]);

  const handleVisualBorderColorApply = useCallback(() => {
    applyStyleValue("borderColor", visualState.visualBorderColorValue, {
      unitType: "raw",
    });
  }, [applyStyleValue, visualState.visualBorderColorValue]);

  const handleVisualPaddingTopApply = useCallback(() => {
    applyStyleValue("paddingTop", visualState.visualPaddingTopValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualState.visualPaddingTopValue]);

  const handleVisualPaddingRightApply = useCallback(() => {
    applyStyleValue("paddingRight", visualState.visualPaddingRightValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualState.visualPaddingRightValue]);

  const handleVisualPaddingBottomApply = useCallback(() => {
    applyStyleValue("paddingBottom", visualState.visualPaddingBottomValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualState.visualPaddingBottomValue]);

  const handleVisualPaddingLeftApply = useCallback(() => {
    applyStyleValue("paddingLeft", visualState.visualPaddingLeftValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualState.visualPaddingLeftValue]);

  const handleVisualMarginTopApply = useCallback(() => {
    applyStyleValue("marginTop", visualState.visualMarginTopValue, { unitType: "length" });
  }, [applyStyleValue, visualState.visualMarginTopValue]);

  const handleVisualMarginRightApply = useCallback(() => {
    applyStyleValue("marginRight", visualState.visualMarginRightValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualState.visualMarginRightValue]);

  const handleVisualMarginBottomApply = useCallback(() => {
    applyStyleValue("marginBottom", visualState.visualMarginBottomValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualState.visualMarginBottomValue]);

  const handleVisualMarginLeftApply = useCallback(() => {
    applyStyleValue("marginLeft", visualState.visualMarginLeftValue, { unitType: "length" });
  }, [applyStyleValue, visualState.visualMarginLeftValue]);

  useEffect(() => {
    const handler = (event) => {
      const origin = getPreviewOrigin();
      if (origin && event.origin !== origin) return;
      const data = event.data;
      if (!data || typeof data !== "object") return;
      if (data.type === "devplex:visual/hover") {
        dispatchVisual({
          type: "setMany",
          payload: {
            visualHoverRect: data.payload?.rect || null,
            visualHoverMeta: data.payload || null,
          },
        });
        return;
      }
      if (data.type === "devplex:visual/select") {
        const payload = data.payload || null;
        const next = {
          visualSelectedRect: payload?.rect || null,
          visualSelectedMeta: payload || null,
          visualTextValue: payload?.text ?? "",
          visualFontSizeValue: payload?.styles?.fontSize
            ? extractNumberValue(payload.styles.fontSize)
            : "",
          visualFontWeightValue: payload?.styles?.fontWeight
            ? String(payload.styles.fontWeight)
            : "",
          visualLineHeightValue: payload?.styles?.lineHeight
            ? String(payload.styles.lineHeight)
            : "",
          visualTextAlignValue: payload?.styles?.textAlign
            ? String(payload.styles.textAlign)
            : "",
          visualColorValue: payload?.styles?.color
            ? String(payload.styles.color)
            : "",
          visualBackgroundValue: payload?.styles?.backgroundColor
            ? String(payload.styles.backgroundColor)
            : "",
          visualWidthValue: payload?.styles?.width
            ? extractNumberValue(payload.styles.width)
            : "",
          visualHeightValue: payload?.styles?.height
            ? extractNumberValue(payload.styles.height)
            : "",
          visualBorderRadiusValue: payload?.styles?.borderRadius
            ? extractNumberValue(payload.styles.borderRadius)
            : "",
          visualBorderWidthValue: payload?.styles?.borderWidth
            ? extractNumberValue(payload.styles.borderWidth)
            : "",
          visualBorderColorValue: payload?.styles?.borderColor
            ? String(payload.styles.borderColor)
            : "",
          visualPaddingTopValue: payload?.styles?.paddingTop
            ? extractNumberValue(payload.styles.paddingTop)
            : "",
          visualPaddingRightValue: payload?.styles?.paddingRight
            ? extractNumberValue(payload.styles.paddingRight)
            : "",
          visualPaddingBottomValue: payload?.styles?.paddingBottom
            ? extractNumberValue(payload.styles.paddingBottom)
            : "",
          visualPaddingLeftValue: payload?.styles?.paddingLeft
            ? extractNumberValue(payload.styles.paddingLeft)
            : "",
          visualMarginTopValue: payload?.styles?.marginTop
            ? extractNumberValue(payload.styles.marginTop)
            : "",
          visualMarginRightValue: payload?.styles?.marginRight
            ? extractNumberValue(payload.styles.marginRight)
            : "",
          visualMarginBottomValue: payload?.styles?.marginBottom
            ? extractNumberValue(payload.styles.marginBottom)
            : "",
          visualMarginLeftValue: payload?.styles?.marginLeft
            ? extractNumberValue(payload.styles.marginLeft)
            : "",
        };
        dispatchVisual({ type: "setMany", payload: next });
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [getPreviewOrigin]);

  useEffect(() => {
    if (!visualState.visualEditEnabled) {
      dispatchVisual({
        type: "setMany",
        payload: {
          visualHoverRect: null,
          visualHoverMeta: null,
          visualSelectedRect: null,
          visualSelectedMeta: null,
        },
      });
    }
    postPreviewMessage(
      visualState.visualEditEnabled ? "devplex:visual/enable" : "devplex:visual/disable",
    );
  }, [postPreviewMessage, visualState.visualEditEnabled]);

  const handlePreviewLoad = useCallback(() => {
    if (visualState.visualEditEnabled) {
      postPreviewMessage("devplex:visual/enable");
    }
  }, [postPreviewMessage, visualState.visualEditEnabled]);

  const listFilesRecursive = useCallback(async (instance, base) => {
    const out = [];
    const walk = async (p) => {
      let entries = [];
      try {
        entries = await instance.fs.readdir(p, { withFileTypes: true });
      } catch {
        entries = await instance.fs.readdir(p);
      }
      for (const e of entries) {
        let name = e?.name ?? e;
        const full = p.endsWith("/") ? p + name : p + "/" + name;
        if (name === "node_modules") continue;
        let isDir = false;
        if (e && typeof e.isDirectory === "function") {
          isDir = e.isDirectory();
        } else {
          try {
            const s = await instance.fs.stat(full);
            isDir = s?.type === "dir" || s?.isDirectory?.();
          } catch {}
        }
        if (isDir) {
          await walk(full);
        } else {
          out.push(full.replace(/^\//, ""));
        }
      }
    };
    await walk(base);
    return out;
  }, []);

  const refreshExplorer = useCallback(
    async (instance) => {
      const paths = await listFilesRecursive(instance, "/");
      setExplorerPaths(paths);
    },
    [listFilesRecursive],
  );

  useEffect(() => {
    if (!wc) return;
    const intervalId = setInterval(() => {
      refreshExplorer(wc);
    }, 3000);
    return () => clearInterval(intervalId);
  }, [wc, refreshExplorer]);

  const fileList = Object.keys(files);
  const filteredPaths = getFilteredPaths();
  const visiblePaths = filteredPaths;
  const isExpanded = (p) => !!expandedDirs[p];
  const toggleDir = (p) =>
    setExpandedDirs((prev) => ({ ...prev, [p]: !prev[p] }));
  const buildTree = (paths) => {
    const root = { name: "", type: "dir", children: {} };
    for (const p of paths) {
      const parts = p.split("/").filter(Boolean);
      let node = root;
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        const last = i === parts.length - 1;
        if (!node.children[part]) {
          node.children[part] = last
            ? { name: part, type: "file" }
            : { name: part, type: "dir", children: {} };
        }
        node = node.children[part];
      }
    }
    return root;
  };
  const tree = useMemo(() => buildTree(visiblePaths), [visiblePaths]);
  const renderTree = (node, base = "", depth = 0) => {
    if (!node || !node.children) return null;
    const values = Object.values(node.children);
    const dirs = values
      .filter((v) => v.type === "dir")
      .sort((a, b) => a.name.localeCompare(b.name));
    const filesOnly = values
      .filter((v) => v.type === "file")
      .sort((a, b) => a.name.localeCompare(b.name));
    return (
      <>
        {dirs.map((d) => {
          const full = (base ? base + "/" : "") + d.name;
          const expanded = isExpanded(full);
          const arrow = expanded ? "▾" : "▸";
          return (
            <div key={full}>
              <button
                onClick={() => toggleDir(full)}
                className={`w-full text-left px-3 flex items-center py-1.5 text-xs hover:bg-zinc-800 transition-colors ${
                  selectedFile === full ? "bg-z text-white bg-black" : "text-t"
                }`}
                style={{ paddingLeft: depth * 12 }}
              >
                <span className="inline-block w-4 mr-2 ml-4">
                  <IoFolderOpen size={16} className="text-yellow-400" />
                </span>
                {d.name}
                <span className="inline-block w-4 ml-auto">{arrow}</span>
              </button>
              {expanded ? renderTree(d, full, depth + 1) : null}
            </div>
          );
        })}
        {filesOnly.map((f) => {
          const full = (base ? base + "/" : "") + f.name;
          return (
            <button
              key={full}
              onClick={() => handleSelectFile(full)}
              className={`w-full text-left flex cursor-pointer items-center px-3 py-1.5 text-xs hover:bg- transition-colors ${
                selectedFile === full
                  ? "bg-z text-white border-l-2 bg-black/20 border-blue-500"
                  : "text- hover:text-t"
              }`}
              style={{ paddingLeft: depth * 12 }}
            >
              <span className="inline-block w-4 mr-2 ml-4">
                <FileIcon path={full} />
              </span>
              {f.name}
            </button>
          );
        })}
      </>
    );
  };

  const selectedDevice =
    previewDevices.find((device) => device.id === selectedDeviceId) ||
    previewDevices[0];
  const previewWidth = selectedDevice?.width ?? "100%";
  const previewHeight = selectedDevice?.height ?? "100%";
  const maxPreviewZoom = previewZoomLevels[previewZoomLevels.length - 1];
  const scaledPreviewWidth =
    typeof previewWidth === "number" ? previewWidth * previewZoom : "100%";
  const scaledPreviewHeight =
    typeof previewHeight === "number" ? previewHeight * previewZoom : "100%";
  const previewPositionClass = isPreviewMaximized
    ? "fixed inset-0 z-[70]"
    : "absolute top-0 left-0 w-full h-full";
  const popupWidth = 320;
  const popupHeight = 420;
  const popupPadding = 8;
  const computePopupPosition = useCallback(() => {
    if (!visualState.visualSelectedRect) {
      return { top: 12, left: 12 };
    }
    const container = previewFrameWrapperRef.current;
    const containerWidth = container?.clientWidth ?? 0;
    const containerHeight = container?.clientHeight ?? 0;
    // visualSelectedRect coordinates are reported relative to the page inside preview.
    // Use them directly — the scaled preview wrapper will transform them to visual coordinates.
    let left = visualState.visualSelectedRect.x;
    let top = visualState.visualSelectedRect.y + visualState.visualSelectedRect.height + 8;
    if (containerWidth) {
      left = Math.min(
        Math.max(left, popupPadding),
        containerWidth - popupWidth - popupPadding,
      );
    }
    if (containerHeight) {
      top = Math.min(
        Math.max(top, popupPadding),
        containerHeight - popupHeight - popupPadding,
      );
    }
    return { top, left };
  }, [visualState.visualSelectedRect, previewZoom]);
  useEffect(() => {
    if (!visualState.visualSelectedRect) {
      setPopupPosition(null);
      setIsPopupDragging(false);
      return;
    }
    // Only recalculate position if it hasn't been manually dragged
    setPopupPosition((prev) => {
      if (prev) return prev; // Keep dragged position
      return computePopupPosition();
    });
  }, [computePopupPosition, visualState.visualSelectedRect]);
  useEffect(() => {
    if (!isPopupDragging) return;
    const handleMove = (event) => {
      const container = previewFrameWrapperRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const containerWidth = rect.width;
      const containerHeight = rect.height;
      const scale = previewZoom || 1;
      let left = (event.clientX - rect.left - popupDragOffset.current.x) / scale;
      let top = (event.clientY - rect.top - popupDragOffset.current.y) / scale;
      if (containerWidth) {
        left = Math.min(
          Math.max(left, popupPadding),
          containerWidth - popupWidth - popupPadding,
        );
      }
      if (containerHeight) {
        top = Math.min(
          Math.max(top, popupPadding),
          containerHeight - popupHeight - popupPadding,
        );
      }
      setPopupPosition({ top, left });
    };
    const handleUp = () => {
      setIsPopupDragging(false);
    };
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };
  }, [isPopupDragging, popupHeight, popupPadding, popupWidth, previewZoom]);
  const popupStyle = {
    top: popupPosition?.top ?? 12,
    left: popupPosition?.left ?? 12,
  };
  const showTextControls = Boolean(visualState.visualSelectedMeta?.textEditable);
  const handleZoomOut = () => {
    const currentIndex = previewZoomLevels.indexOf(previewZoom);
    if (currentIndex <= 0) return;
    setPreviewZoom(previewZoomLevels[currentIndex - 1]);
  };
  const handleZoomIn = () => {
    const currentIndex = previewZoomLevels.indexOf(previewZoom);
    if (currentIndex === -1 || currentIndex >= previewZoomLevels.length - 1) {
      return;
    }
    setPreviewZoom(previewZoomLevels[currentIndex + 1]);
  };
  const handleDeviceSelect = (device) => {
    setSelectedDeviceId(device.id);
    setPreviewViewport(device.type);
    setIsDeviceMenuOpen(false);
  };
  const handlePopupMouseDown = useCallback((event) => {
    if (!previewFrameWrapperRef.current || !popupRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    const containerRect =
      previewFrameWrapperRef.current.getBoundingClientRect();
    const popupRect = popupRef.current.getBoundingClientRect();
    const offsetX = event.clientX - popupRect.left;
    const offsetY = event.clientY - popupRect.top;
    popupDragOffset.current = { x: offsetX, y: offsetY };
    setIsPopupDragging(true);
    setPopupPosition((prev) => {
      if (prev) return prev;
      const scale = previewZoom || 1;
      const left = (popupRect.left - containerRect.left) / scale;
      const top = (popupRect.top - containerRect.top) / scale;
      return { left, top };
    });
  }, [previewZoom]);

  const rawPlan =
    userDetails?.subscription?.plan ||
    user?.plan ||
    user?.subscription?.plan ||
    "free";
  const normalizedPlan =
    rawPlan?.toLowerCase() === "buisness" ||
    rawPlan?.toLowerCase() === "busines"
      ? "business"
      : rawPlan?.toLowerCase();
  const isFreePlan = !normalizedPlan || normalizedPlan === "free";

  return (
    <div className="h-full relative rounded-xl border border-zi overflow-hidden mx-1 bg-zi text-t flex flex-col shadow-2xl">
      <div className="h-10 hidden bg-z border-b border-zinnc-700 flex items-center px-4">
        <span className="text-sm font-medium tracking-wide text-t">WebContainer IDE</span>
        {isBooting && (
          <span className="ml-4 text-xs text-yellow-400 flex items-center gap-1">
             <span className="animate-spin">⟳</span> Starting...
          </span>
        )}
        {serverUrl && (
          <span className="ml-4 text-xs text-green-400 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-400"></span> Running
          </span>
        )}
        <div className="ml-auto">
          <button
            onClick={() => setShowPreview((prev) => !prev)}
            className="text-xs px-3 py-1.5 rounded bg-z text-t hover:bg- transition-colors border border-zi"
          >
            {showPreview ? "Show Editor" : "Show Preview"}
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden" ref={mainColumnRef}>
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Sidebar */}
          <div
            className="bg-[#1e1e1e] border-r rounded-tl-xl min-h-full border-zi flex flex-col transition-[width] duration-200 ease-out"
            style={{ width: sidebarWidth }}
          >
            <div className="px-4 py-2 text-[11px] font-bold text- uppercase tracking-wider flex items-center bg-[#1e1e1e]">
              <span className="flex gap-1 items-center">
               <span>EXPLORER</span>
              </span>
              <button
                className="ml-auto p-1 rounded hover:bg- text- hover:text-white transition-colors"
                title="Refresh Explorer"
                onClick={() => {
                  if (wc) {
                    refreshExplorer(wc);
                  }
                }}
              >
                <RefreshCw size={12} />
              </button>
            </div>
            <div className="px-3 pb-2 border-b border-zi">
              <input
                type="text"
                placeholder="Search files..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-1.5 bg-[#171717] rounded-md text-xs text-t placeholder:text- focus:outline-none focus:ring-1 focus:ring-blue-500 border border-transparent focus:border-blue-500 transition-all"
              />
            </div>
              <div className="flex-1 overflow-y-auto scrollbar-custom py-2">
              {visiblePaths.length === 0 && searchQuery ? (
                <div className="flex items-center justify-center h-full text- text-xs">
                  <div className="text-center">
                    <div className="mb-2 opacity-50">📁</div>
                    <div>No files found</div>
                  </div>
                </div>
              ) : (
                renderTree(tree)
              )}
            </div>
          </div>
          <div
            onMouseDown={handleSidebarResizeStart}
            className="w-1 bg-zi hover:bg-blue-500 cursor-col-resize transition-colors select-none z-10"
          />
          {/* Editor */}
          <div className="flex-1 flex min-w-0 min-h-0 overflow-hidden">
            {showPreview ? (
              <div
                ref={previewContainerRef}
                className={`${previewPositionClass} rounded-2xl border border-zinc-800 overflow-hidden flex flex-col bg-white z-50 min-h-0`}
              >
                <div className="h-10  bg-[#252526] border-b border-[#1e1e1e] flex items-center justify-between gap-3 px-3">
                  <div className="flex items-center gap-2">
                    <div className="hidden md:flex items-center bg-black border border-zinc-700 rounded-full p-1">
                      {[
                        { label: "Mobile", icon: <Smartphone size={14} /> },
                        { label: "Tablet", icon: <Tablet size={14} /> },
                        { label: "Desktop", icon: <Monitor size={14} /> },
                      ].map((item) => (
                        <button
                          key={item.label}
                          onClick={() => setPreviewViewport(item.label)}
                          className={`px-2 py-1 rounded-full cursor-pointer transition-colors text-xs ${
                            previewViewport === item.label
                              ? "bg-blue-900/50 text-blue-400"
                              : "text-zinc-400 hover:text-white"
                          }`}
                          title={item.label}
                        >
                          {item.icon}
                        </button>
                      ))}
                    </div>
                    <div className="relative">
                      <button
                        ref={deviceButtonRef}
                        onClick={() => setIsDeviceMenuOpen((prev) => !prev)}
                        className="flex items-center gap-2 bg-black border border-zinc-700 rounded-full px-3 py-1.5 text-xs text-zinc-200 hover:text-white transition-colors"
                        title="Screen size"
                      >
                        <span className="whitespace-nowrap">
                          {selectedDevice.label}
                        </span>
                        <span className="text-zinc-400">
                          {typeof previewWidth === "number" &&
                          typeof previewHeight === "number"
                            ? `${previewWidth}×${previewHeight}`
                            : "Auto"}
                        </span>
                        <ChevronDown size={14} className="text-zinc-400" />
                      </button>
                      {isDeviceMenuOpen && (
                        <div
                          ref={deviceMenuRef}
                          className="absolute z-50 mt-2 w-64 max-h-[320px] overflow-y-auto scrollbar-custom rounded-lg border border-zinc-800 bg-[#1f1f1f] shadow-xl"
                        >
                          {["Mobile", "Tablet", "Desktop"].map((group) => {
                            const devices = previewDevices.filter(
                              (device) => device.type === group,
                            );
                            if (!devices.length) return null;
                            return (
                              <div key={group} className="py-1">
                                <div className="px-3 py-1 text-[10px] uppercase tracking-wide text-zinc-500">
                                  {group}
                                </div>
                                {devices.map((device) => (
                                  <button
                                    key={device.id}
                                    onClick={() => handleDeviceSelect(device)}
                                    className={`w-full text-left flex items-center justify-between px-3 py-1.5 text-xs transition-colors ${
                                      device.id === selectedDevice.id
                                        ? "bg-blue-900/40 text-blue-300"
                                        : "text-zinc-300 hover:bg-[#2a2d2e] hover:text-white"
                                    }`}
                                  >
                                    <span>{device.label}</span>
                                    <span className="text-zinc-500">
                                      {typeof device.width === "number" &&
                                      typeof device.height === "number"
                                        ? `${device.width}×${device.height}`
                                        : "Auto"}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 bg-black border border-zinc-700 rounded-full pl-4 pr-1 py-1 min-w-[350px]">
                      <input
                        value={previewInput}
                        onChange={(e) => setPreviewInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handlePreviewNavigate();
                          }
                        }}
                        placeholder="/"
                        className="flex-1 bg-transparent text-xs text-zinc-200 outline-none placeholder:text-zinc-500 min-w-0"
                      />
                      <button
                        onClick={handlePreviewNavigate}
                        className="py-1 px-4 cursor-pointer rounded-full bg-zinc-700 hover:bg-[#2a2d2e] text-zinc-300 hover:text-white transition-colors"
                        title="Go"
                      >
                        <Check size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 bg-black border border-zinc-700 rounded-full px-2 py-1 text-xs text-zinc-200">
                      <button
                        onClick={handleZoomOut}
                        className="p-1 rounded hover:bg-[#2a2d2e] text-zinc-400 hover:text-white transition-colors"
                        title="Zoom out"
                        disabled={previewZoom === previewZoomLevels[0]}
                      >
                        <ZoomOut size={14} />
                      </button>
                      <select
                        value={previewZoom}
                        onChange={(e) => setPreviewZoom(Number(e.target.value))}
                        className="bg-transparent text-xs text-zinc-200 outline-none"
                      >
                        {previewZoomLevels.map((level) => (
                          <option key={level} value={level}>
                            {Math.round(level * 100)}%
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={handleZoomIn}
                        className="p-1 rounded hover:bg-[#2a2d2e] text-zinc-400 hover:text-white transition-colors"
                        title="Zoom in"
                        disabled={previewZoom === maxPreviewZoom}
                      >
                        <ZoomIn size={14} />
                      </button>
                    </div>
                    <button
                      onClick={() =>
                        dispatchVisual({
                          type: "set",
                          key: "visualEditEnabled",
                          value: !visualState.visualEditEnabled,
                        })
                      }
                      className={`px-3 py-1 flex items-center gap-1 rounded-full text-xs transition-colors ${
                        visualState.visualEditEnabled
                          ? "bg-blue-600/20 text-blue-300 border border-blue-500/50"
                          : "bg-zinc-700 text-zinc-300 hover:text-white"
                      }`}
                      title="Visual Edit"
                    >
                      <LucideMousePointerClick size={16} />
                      Visual Edit
                    </button>
                    <button
                      onClick={handlePreviewRefresh}
                      className="p-1 rounded cursor-pointer hover:bg-[#2a2d2e] text-zinc-400 hover:text-white transition-colors"
                      title="Refresh"
                    >
                      <RefreshCw size={14} />
                    </button>
                    <button
                      onClick={handlePreviewFullscreenToggle}
                      className="p-1 rounded hover:bg-[#2a2d2e] cursor-pointer text-zinc-400 hover:text-white transition-colors"
                      title={isPreviewMaximized ? "Restore" : "Maximize"}
                    >
                      {isPreviewMaximized ? (
                        <Minimize2 size={14} />
                      ) : (
                        <Maximize2 size={14} />
                      )}
                    </button>
                  </div>
                </div>
                <div className="flex-1 relative min-h-0 bg-zinc-950">
                  {isBooting ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-zinc-900">
                      <div className="text-center flex flex-col items-center justify-center">
                        <img
                          src="/assets/logo3d.png" // Replace with your actual logo path
                          alt="Logo"
                          className="w-36 h-36 object-contain rounded-full animate-pulse "
                        />
                        <div className="text-gray-700">
                          Starting development server...
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center  bg-zinc-900">
                      <div
                        className="relative"
                        style={{
                          width: scaledPreviewWidth,
                          height: scaledPreviewHeight,
                          maxWidth: "100%",
                          maxHeight: "100%",
                        }}
                      >
                        <div
                          ref={previewFrameWrapperRef}
                          className="h-full bg-white shadow-xl relative overflow-hidden"
                          style={{
                            width: previewWidth,
                            height: previewHeight,
                            maxWidth: "100%",
                            maxHeight: "100%",
                            transform: `scale(${previewZoom})`,
                            transformOrigin: "top left",
                          }}
                        >
                          <iframe
                            ref={iframeRef}
                            src={previewUrl || serverUrl}
                            className="w-full h-full border-0"
                            title="Preview"
                            onLoad={handlePreviewLoad}
                          />
                        <VisualEditPanel
                          previewZoom={previewZoom}
                          visualEditEnabled={visualState.visualEditEnabled}
                          visualHoverRect={visualState.visualHoverRect}
                          visualHoverMeta={visualState.visualHoverMeta}
                          visualSelectedRect={visualState.visualSelectedRect}
                          visualSelectedMeta={visualState.visualSelectedMeta}
                          popupRef={popupRef}
                          popupStyle={popupStyle}
                          showTextControls={showTextControls}
                          handlePopupMouseDown={handlePopupMouseDown}
                          visualTextValue={visualState.visualTextValue}
                          setVisualTextValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualTextValue", value: v })
                          }
                          handleVisualTextApply={handleVisualTextApply}
                          postPreviewMessage={postPreviewMessage}
                          visualFontSizeValue={visualState.visualFontSizeValue}
                          setVisualFontSizeValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualFontSizeValue", value: v })
                          }
                          handleVisualFontSizeApply={handleVisualFontSizeApply}
                          visualFontWeightValue={visualState.visualFontWeightValue}
                          setVisualFontWeightValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualFontWeightValue", value: v })
                          }
                          handleVisualFontWeightApply={handleVisualFontWeightApply}
                          visualLineHeightValue={visualState.visualLineHeightValue}
                          setVisualLineHeightValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualLineHeightValue", value: v })
                          }
                          handleVisualLineHeightApply={handleVisualLineHeightApply}
                          visualTextAlignValue={visualState.visualTextAlignValue}
                          setVisualTextAlignValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualTextAlignValue", value: v })
                          }
                          applyStyleValue={applyStyleValue}
                          visualColorValue={visualState.visualColorValue}
                          setVisualColorValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualColorValue", value: v })
                          }
                          handleVisualColorApply={handleVisualColorApply}
                          visualBackgroundValue={visualState.visualBackgroundValue}
                          setVisualBackgroundValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualBackgroundValue", value: v })
                          }
                          handleVisualBackgroundApply={handleVisualBackgroundApply}
                          visualWidthValue={visualState.visualWidthValue}
                          setVisualWidthValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualWidthValue", value: v })
                          }
                          handleVisualWidthApply={handleVisualWidthApply}
                          visualHeightValue={visualState.visualHeightValue}
                          setVisualHeightValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualHeightValue", value: v })
                          }
                          handleVisualHeightApply={handleVisualHeightApply}
                          visualBorderRadiusValue={visualState.visualBorderRadiusValue}
                          setVisualBorderRadiusValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualBorderRadiusValue", value: v })
                          }
                          handleVisualBorderRadiusApply={handleVisualBorderRadiusApply}
                          visualBorderWidthValue={visualState.visualBorderWidthValue}
                          setVisualBorderWidthValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualBorderWidthValue", value: v })
                          }
                          handleVisualBorderWidthApply={handleVisualBorderWidthApply}
                          visualBorderColorValue={visualState.visualBorderColorValue}
                          setVisualBorderColorValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualBorderColorValue", value: v })
                          }
                          handleVisualBorderColorApply={handleVisualBorderColorApply}
                          visualPaddingTopValue={visualState.visualPaddingTopValue}
                          setVisualPaddingTopValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualPaddingTopValue", value: v })
                          }
                          handleVisualPaddingTopApply={handleVisualPaddingTopApply}
                          visualPaddingRightValue={visualState.visualPaddingRightValue}
                          setVisualPaddingRightValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualPaddingRightValue", value: v })
                          }
                          handleVisualPaddingRightApply={handleVisualPaddingRightApply}
                          visualPaddingBottomValue={visualState.visualPaddingBottomValue}
                          setVisualPaddingBottomValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualPaddingBottomValue", value: v })
                          }
                          handleVisualPaddingBottomApply={handleVisualPaddingBottomApply}
                          visualPaddingLeftValue={visualState.visualPaddingLeftValue}
                          setVisualPaddingLeftValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualPaddingLeftValue", value: v })
                          }
                          handleVisualPaddingLeftApply={handleVisualPaddingLeftApply}
                          visualMarginTopValue={visualState.visualMarginTopValue}
                          setVisualMarginTopValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualMarginTopValue", value: v })
                          }
                          handleVisualMarginTopApply={handleVisualMarginTopApply}
                          visualMarginRightValue={visualState.visualMarginRightValue}
                          setVisualMarginRightValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualMarginRightValue", value: v })
                          }
                          handleVisualMarginRightApply={handleVisualMarginRightApply}
                          visualMarginBottomValue={visualState.visualMarginBottomValue}
                          setVisualMarginBottomValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualMarginBottomValue", value: v })
                          }
                          handleVisualMarginBottomApply={handleVisualMarginBottomApply}
                          visualMarginLeftValue={visualState.visualMarginLeftValue}
                          setVisualMarginLeftValue={(v) =>
                            dispatchVisual({ type: "set", key: "visualMarginLeftValue", value: v })
                          }
                          handleVisualMarginLeftApply={handleVisualMarginLeftApply}
                        />
                      </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col min-h-0 min-w-0 bg-zinc-900">
                <div ref={tabsRef} className="flex-none h-fit bg-[#171717] border-b border-zi overflow-x-auto overflow-y-hidden flex items-center scrollbar-none">
                  {openFiles.map((file) => (
                    <div
                      key={file}
                      data-file={file}
                      onClick={() => setSelectedFile(file)}
                      className={`flex group items-center gap-2 px-3 py-2 border-r border-zi cursor-pointer whitespace-nowrap transition-colors text-xs ${
                        selectedFile === file
                          ? "bg-[#1e1e1e] text-t border-t-2 border-t-blue-500 border-b-transparent"
                          : "bg-[#171717] text-zinc-300 hover:bg- hover:text-t border-t-2 border-t-transparent"
                      }`}
                    >
                      <FileIcon path={file} />
                      <span>{file.split("/").pop()}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCloseFile(file);
                        }}
                        className="ml-1 p-0.5 rounded-md hover:bg-zinc-700 opacity-0 group-hover:opacity-100 transition-all duration-200"
                        title="Close file"
                      >
                        <X size={12}/>
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex-1 min-h-0 pt-1 bg-[#1e1e1e]">
                  <Editor
                    language={
                      selectedFile.endsWith(".jsx") ||
                      selectedFile.endsWith(".js")
                        ? "javascript"
                        : selectedFile.endsWith(".json")
                          ? "json"
                          : selectedFile.endsWith(".html")
                            ? "html"
                            : "plaintext"
                    }
                    value={files[selectedFile]?.file.contents || ""}
                    onChange={handleCodeChange}
                    theme="vs-dark"
                    options={{
                      fontSize: 12,
                      minimap: { enabled: false },
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      tabSize: 2,
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Terminal  */}
        <div
          onMouseDown={handleTerminalResizeStart}
          className="h-1 bg-zi hover:bg-blue-500 cursor-row-resize transition-colors select-none z-10"
        />
        <div
          className="flex-none shrink-0 flex flex-col  transition-[height] duration-200 ease-out"
          style={{ height: terminalHeight }}
        >
          <div className="flex-1 border-t border-zi flex flex-col min-h-0">
            <div
              onMouseDown={handleTerminalResizeStart}
              className="h-fit bg-z bg-[#171717] border-b border-zi flex items-center   cursor-row-resize select-none"
            >
              <div className="flex  ">
                {terminals.map((terminal) => (
                  <button
                    key={terminal.id}
                    onClick={() => setActiveTerminal(terminal.id)}
                    className={`text-[11px] px-4 cursor-pointer uppercase tracking-wide font-medium py-2 px-1 flex items-center gap-1.5 transition-all border-b-2 ${
                      activeTerminal === terminal.id
                        ? "border-blue-500 bg-[#1e1e1e] text-zinc-200"
                        : "border-transparent text-white"
                    }`}
                  >
                    {terminal.icon}
                    {terminal.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 overflow-hidden  min-h-0 p-2">
              {wc &&
                terminals.map((terminal) => (
                  <div
                    key={terminal.id}
                    className={
                      activeTerminal === terminal.id
                        ? "h-full w-full"
                        : "hidden"
                    }
                  >
                    <Terminal
                      terminalId={terminal.id}
                      initialCommand={terminal.initialCommand}
                      isActive={activeTerminal === terminal.id}
                    />
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
