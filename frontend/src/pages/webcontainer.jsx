import React, { useCallback, useEffect, useRef, useState } from "react";
import { WebContainer } from "@webcontainer/api";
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
    // If not isolated, reload the page to ensure headers are applied by the server.
    if (!window.crossOriginIsolated) {
      window.location.reload();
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
  const [visualEditEnabled, setVisualEditEnabled] = useState(false);
  const [visualHoverRect, setVisualHoverRect] = useState(null);
  const [visualSelectedRect, setVisualSelectedRect] = useState(null);
  const [visualSelectedMeta, setVisualSelectedMeta] = useState(null);
  const [visualTextValue, setVisualTextValue] = useState("");
  const [visualFontSizeValue, setVisualFontSizeValue] = useState("");
  const [visualFontWeightValue, setVisualFontWeightValue] = useState("");
  const [visualLineHeightValue, setVisualLineHeightValue] = useState("");
  const [visualTextAlignValue, setVisualTextAlignValue] = useState("");
  const [visualColorValue, setVisualColorValue] = useState("");
  const [visualBackgroundValue, setVisualBackgroundValue] = useState("");
  const [visualWidthValue, setVisualWidthValue] = useState("");
  const [visualHeightValue, setVisualHeightValue] = useState("");
  const [visualBorderRadiusValue, setVisualBorderRadiusValue] = useState("");
  const [visualBorderWidthValue, setVisualBorderWidthValue] = useState("");
  const [visualBorderColorValue, setVisualBorderColorValue] = useState("");
  const [visualPaddingTopValue, setVisualPaddingTopValue] = useState("");
  const [visualPaddingRightValue, setVisualPaddingRightValue] = useState("");
  const [visualPaddingBottomValue, setVisualPaddingBottomValue] = useState("");
  const [visualPaddingLeftValue, setVisualPaddingLeftValue] = useState("");
  const [visualMarginTopValue, setVisualMarginTopValue] = useState("");
  const [visualMarginRightValue, setVisualMarginRightValue] = useState("");
  const [visualMarginBottomValue, setVisualMarginBottomValue] = useState("");
  const [visualMarginLeftValue, setVisualMarginLeftValue] = useState("");
  const [popupPosition, setPopupPosition] = useState(null);
  const [isPopupDragging, setIsPopupDragging] = useState(false);
  const iframeRef = useRef(null);
  const previewFrameWrapperRef = useRef(null);
  const previewContainerRef = useRef(null);
  const popupRef = useRef(null);
  const popupDragOffset = useRef({ x: 0, y: 0 });
  const deviceMenuRef = useRef(null);
  const deviceButtonRef = useRef(null);
  const hasInitialized = useRef(false);
  const [explorerPaths, setExplorerPaths] = useState([]);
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
            const bridgeScript = `<script>(function(){if(window.__DEVPLEX_VISUAL_EDIT__){return;}var state={enabled:false,selected:null,hoverEl:null};window.__DEVPLEX_VISUAL_EDIT__=state;var send=function(type,payload){if(window.parent){window.parent.postMessage({type:type,payload:payload},"*");}};var isTextEditable=function(el){if(!el){return false;}var tag=el.tagName;var allowTags={P:true,SPAN:true,H1:true,H2:true,H3:true,H4:true,H5:true,H6:true,BUTTON:true,LABEL:true,LI:true,TD:true,TH:true,A:true,SMALL:true,EM:true,STRONG:true};return !!allowTags[tag];};var extract=function(el){if(!el){return null;}var rect=el.getBoundingClientRect();var styles=window.getComputedStyle(el);return{tag:el.tagName,text:el.textContent||"",textEditable:isTextEditable(el),rect:{x:rect.x,y:rect.y,width:rect.width,height:rect.height},styles:{fontSize:styles.fontSize,fontWeight:styles.fontWeight,color:styles.color,backgroundColor:styles.backgroundColor,lineHeight:styles.lineHeight,textAlign:styles.textAlign,width:styles.width,height:styles.height,borderRadius:styles.borderRadius,borderWidth:styles.borderWidth,borderColor:styles.borderColor,paddingTop:styles.paddingTop,paddingRight:styles.paddingRight,paddingBottom:styles.paddingBottom,paddingLeft:styles.paddingLeft,marginTop:styles.marginTop,marginRight:styles.marginRight,marginBottom:styles.marginBottom,marginLeft:styles.marginLeft}};};var rafId=0;var handleMove=function(e){if(!state.enabled){return;}if(rafId){return;}rafId=requestAnimationFrame(function(){rafId=0;var el=document.elementFromPoint(e.clientX,e.clientY);if(!el||el===document.body||el===document.documentElement){return;}state.hoverEl=el;send("devplex:visual/hover",extract(el));});};var handleClick=function(e){if(!state.enabled){return;}var el=document.elementFromPoint(e.clientX,e.clientY);if(!el||el===document.body||el===document.documentElement){return;}e.preventDefault();e.stopPropagation();state.selected=el;send("devplex:visual/select",extract(el));};var enable=function(){if(state.enabled){return;}state.enabled=true;document.addEventListener("mousemove",handleMove,true);document.addEventListener("click",handleClick,true);};var disable=function(){state.enabled=false;document.removeEventListener("mousemove",handleMove,true);document.removeEventListener("click",handleClick,true);};var updateSelected=function(payload){if(!state.selected){return;}if(payload.text!==undefined){state.selected.textContent=payload.text;}if(payload.style&&typeof payload.style==="object"){Object.keys(payload.style).forEach(function(key){state.selected.style[key]=payload.style[key];});}send("devplex:visual/select",extract(state.selected));};var onMessage=function(event){var data=event&&event.data;if(!data||typeof data!=="object"){return;}if(data.type==="devplex:visual/enable"){enable();return;}if(data.type==="devplex:visual/disable"){disable();return;}if(data.type==="devplex:visual/update"){updateSelected(data.payload||{});return;}if(data.type==="devplex:visual/ping"){send("devplex:visual/pong",{ready:true});}};window.addEventListener("message",onMessage);})();</script>`;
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

        await refreshExplorer(instance);

        instance.on("server-ready", (port, url) => {
          console.log("Server ready at:", url);
          setServerUrl(url);
          setIsBooting(false);
          setShowPreview(true);
          if (workspaceNav?.setActiveTab) {
            workspaceNav.setActiveTab("preview");
          }
        });
      } catch (error) {
        console.error("Init error:", error);
        setIsBooting(false);
      }
    };

    init();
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

    try {
      await wc.fs.writeFile(selectedFile, value);
    } catch (error) {
      console.error(`Error writing file: ${error.message}`);
    }
  };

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

  const postPreviewMessage = useCallback((type, payload) => {
    const frame = iframeRef.current;
    if (!frame || !frame.contentWindow) return;
    frame.contentWindow.postMessage({ type, payload }, "*");
  }, []);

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
      if (!visualSelectedRect) return;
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
    [
      normalizeLengthValue,
      normalizeLineHeightValue,
      postPreviewMessage,
      visualSelectedRect,
    ],
  );

  const handleVisualTextApply = useCallback(() => {
    if (!visualSelectedRect) return;
    postPreviewMessage("devplex:visual/update", { text: visualTextValue });
  }, [postPreviewMessage, visualSelectedRect, visualTextValue]);

  const handleVisualFontSizeApply = useCallback(() => {
    applyStyleValue("fontSize", visualFontSizeValue, { unitType: "length" });
  }, [applyStyleValue, visualFontSizeValue]);

  const handleVisualFontWeightApply = useCallback(() => {
    applyStyleValue("fontWeight", visualFontWeightValue, { unitType: "raw" });
  }, [applyStyleValue, visualFontWeightValue]);

  const handleVisualLineHeightApply = useCallback(() => {
    applyStyleValue("lineHeight", visualLineHeightValue, {
      unitType: "lineHeight",
    });
  }, [applyStyleValue, visualLineHeightValue]);

  const handleVisualTextAlignApply = useCallback(() => {
    applyStyleValue("textAlign", visualTextAlignValue, { unitType: "raw" });
  }, [applyStyleValue, visualTextAlignValue]);

  const handleVisualColorApply = useCallback(() => {
    applyStyleValue("color", visualColorValue, { unitType: "raw" });
  }, [applyStyleValue, visualColorValue]);

  const handleVisualBackgroundApply = useCallback(() => {
    applyStyleValue("backgroundColor", visualBackgroundValue, {
      unitType: "raw",
    });
  }, [applyStyleValue, visualBackgroundValue]);

  const handleVisualWidthApply = useCallback(() => {
    applyStyleValue("width", visualWidthValue, { unitType: "length" });
  }, [applyStyleValue, visualWidthValue]);

  const handleVisualHeightApply = useCallback(() => {
    applyStyleValue("height", visualHeightValue, { unitType: "length" });
  }, [applyStyleValue, visualHeightValue]);

  const handleVisualBorderRadiusApply = useCallback(() => {
    applyStyleValue("borderRadius", visualBorderRadiusValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualBorderRadiusValue]);

  const handleVisualBorderWidthApply = useCallback(() => {
    applyStyleValue("borderWidth", visualBorderWidthValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualBorderWidthValue]);

  const handleVisualBorderColorApply = useCallback(() => {
    applyStyleValue("borderColor", visualBorderColorValue, {
      unitType: "raw",
    });
  }, [applyStyleValue, visualBorderColorValue]);

  const handleVisualPaddingTopApply = useCallback(() => {
    applyStyleValue("paddingTop", visualPaddingTopValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualPaddingTopValue]);

  const handleVisualPaddingRightApply = useCallback(() => {
    applyStyleValue("paddingRight", visualPaddingRightValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualPaddingRightValue]);

  const handleVisualPaddingBottomApply = useCallback(() => {
    applyStyleValue("paddingBottom", visualPaddingBottomValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualPaddingBottomValue]);

  const handleVisualPaddingLeftApply = useCallback(() => {
    applyStyleValue("paddingLeft", visualPaddingLeftValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualPaddingLeftValue]);

  const handleVisualMarginTopApply = useCallback(() => {
    applyStyleValue("marginTop", visualMarginTopValue, { unitType: "length" });
  }, [applyStyleValue, visualMarginTopValue]);

  const handleVisualMarginRightApply = useCallback(() => {
    applyStyleValue("marginRight", visualMarginRightValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualMarginRightValue]);

  const handleVisualMarginBottomApply = useCallback(() => {
    applyStyleValue("marginBottom", visualMarginBottomValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualMarginBottomValue]);

  const handleVisualMarginLeftApply = useCallback(() => {
    applyStyleValue("marginLeft", visualMarginLeftValue, {
      unitType: "length",
    });
  }, [applyStyleValue, visualMarginLeftValue]);

  useEffect(() => {
    const handler = (event) => {
      const origin = getPreviewOrigin();
      if (origin && event.origin !== origin) return;
      const data = event.data;
      if (!data || typeof data !== "object") return;
      if (data.type === "devplex:visual/hover") {
        setVisualHoverRect(data.payload?.rect || null);
        return;
      }
      if (data.type === "devplex:visual/select") {
        const payload = data.payload || null;
        setVisualSelectedRect(payload?.rect || null);
        setVisualSelectedMeta(payload || null);
        if (payload?.text !== undefined) {
          setVisualTextValue(payload.text);
        }
        if (payload?.styles?.fontSize) {
          setVisualFontSizeValue(extractNumberValue(payload.styles.fontSize));
        }
        if (payload?.styles?.fontWeight) {
          setVisualFontWeightValue(String(payload.styles.fontWeight));
        }
        if (payload?.styles?.lineHeight) {
          setVisualLineHeightValue(String(payload.styles.lineHeight));
        }
        if (payload?.styles?.textAlign) {
          setVisualTextAlignValue(String(payload.styles.textAlign));
        }
        if (payload?.styles?.color) {
          setVisualColorValue(String(payload.styles.color));
        }
        if (payload?.styles?.backgroundColor) {
          setVisualBackgroundValue(String(payload.styles.backgroundColor));
        }
        if (payload?.styles?.width) {
          setVisualWidthValue(extractNumberValue(payload.styles.width));
        }
        if (payload?.styles?.height) {
          setVisualHeightValue(extractNumberValue(payload.styles.height));
        }
        if (payload?.styles?.borderRadius) {
          setVisualBorderRadiusValue(
            extractNumberValue(payload.styles.borderRadius),
          );
        }
        if (payload?.styles?.borderWidth) {
          setVisualBorderWidthValue(
            extractNumberValue(payload.styles.borderWidth),
          );
        }
        if (payload?.styles?.borderColor) {
          setVisualBorderColorValue(String(payload.styles.borderColor));
        }
        if (payload?.styles?.paddingTop) {
          setVisualPaddingTopValue(
            extractNumberValue(payload.styles.paddingTop),
          );
        }
        if (payload?.styles?.paddingRight) {
          setVisualPaddingRightValue(
            extractNumberValue(payload.styles.paddingRight),
          );
        }
        if (payload?.styles?.paddingBottom) {
          setVisualPaddingBottomValue(
            extractNumberValue(payload.styles.paddingBottom),
          );
        }
        if (payload?.styles?.paddingLeft) {
          setVisualPaddingLeftValue(
            extractNumberValue(payload.styles.paddingLeft),
          );
        }
        if (payload?.styles?.marginTop) {
          setVisualMarginTopValue(extractNumberValue(payload.styles.marginTop));
        }
        if (payload?.styles?.marginRight) {
          setVisualMarginRightValue(
            extractNumberValue(payload.styles.marginRight),
          );
        }
        if (payload?.styles?.marginBottom) {
          setVisualMarginBottomValue(
            extractNumberValue(payload.styles.marginBottom),
          );
        }
        if (payload?.styles?.marginLeft) {
          setVisualMarginLeftValue(
            extractNumberValue(payload.styles.marginLeft),
          );
        }
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [getPreviewOrigin]);

  useEffect(() => {
    if (!visualEditEnabled) {
      setVisualHoverRect(null);
      setVisualSelectedRect(null);
      setVisualSelectedMeta(null);
    }
    postPreviewMessage(
      visualEditEnabled ? "devplex:visual/enable" : "devplex:visual/disable",
    );
  }, [postPreviewMessage, visualEditEnabled]);

  const handlePreviewLoad = useCallback(() => {
    if (visualEditEnabled) {
      postPreviewMessage("devplex:visual/enable");
    }
  }, [postPreviewMessage, visualEditEnabled]);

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
    }, 1000);
    return () => clearInterval(intervalId);
  }, [wc, refreshExplorer]);

  const fileList = Object.keys(files);
  const visiblePaths = explorerPaths.length ? explorerPaths : fileList;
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
                className={`w-full text-left px-3 flex items-center py-1.5 text-xs hover:bg-[#2a2d2e] transition-colors ${
                  selectedFile === full ? "bg-[#37373d]" : ""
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
              className={`w-full text-left flex items-center px-3 py-1.5 text-xs hover:bg-[#2a2d2e] transition-colors ${
                selectedFile === full
                  ? "bg-blue-900/20 text-blue-400"
                  : "text-zinc-300"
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
    if (!visualSelectedRect) {
      return { top: 12, left: 12 };
    }
    const container = previewFrameWrapperRef.current;
    const containerWidth = container?.clientWidth ?? 0;
    const containerHeight = container?.clientHeight ?? 0;
    let left = visualSelectedRect.x;
    let top = visualSelectedRect.y + visualSelectedRect.height + 8;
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
  }, [visualSelectedRect]);
  useEffect(() => {
    if (!visualSelectedRect) {
      setPopupPosition(null);
      setIsPopupDragging(false);
      return;
    }
    setPopupPosition(computePopupPosition());
  }, [computePopupPosition, visualSelectedRect]);
  useEffect(() => {
    if (!isPopupDragging) return;
    const handleMove = (event) => {
      const container = previewFrameWrapperRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const containerWidth = rect.width;
      const containerHeight = rect.height;
      let left = event.clientX - rect.left - popupDragOffset.current.x;
      let top = event.clientY - rect.top - popupDragOffset.current.y;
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
  }, [isPopupDragging, popupHeight, popupPadding, popupWidth]);
  const popupStyle = {
    top: popupPosition?.top ?? 12,
    left: popupPosition?.left ?? 12,
  };
  const showTextControls = Boolean(visualSelectedMeta?.textEditable);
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
      const left = popupRect.left - containerRect.left;
      const top = popupRect.top - containerRect.top;
      return { left, top };
    });
  }, []);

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
    <div className="h-full relative rounded-2xl border border-zinc-700 overflow-hidden m-1 bg-[#1e1e1e] text-white flex flex-col">
      <div className="h-10 hidden bg-[#323233] border-b border-zinc-700 flex items-center px-4">
        <span className="text-sm font-semibold">WebContainer IDE</span>
        {isBooting && (
          <span className="ml-4 text-xs text-yellow-400">⏳ Starting...</span>
        )}
        {serverUrl && (
          <span className="ml-4 text-xs text-green-400">✓ Running</span>
        )}
        <div className="ml-auto">
          <button
            onClick={() => setShowPreview((prev) => !prev)}
            className="text-xs px-3 py-1 rounded bg-[#2a2d2e] text-gray-300 hover:text-white"
          >
            {showPreview ? "Editor" : "Preview"}
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden" ref={mainColumnRef}>
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Sidebar */}
          <div
            className="bg-[#1e1e1e] border-r rounded-tl-2xl min-h-full border-zinc-700 flex flex-col transition-[width] duration-200 ease-out"
            style={{ width: sidebarWidth }}
          >
            <div className="px-3 rounded-tl-2xl py-2 text-sm bg-zinc-900 border-b border-zinc-700 text-gray-300 tracking-wide flex items-center">
              <span className="flex gap-1 items-center">
                <GitFork size={16} /> <span>Files</span>
              </span>
              <button
                className="ml-auto text-[10px] px-2 py-1 rounded bg-[#2a2d2e] text-gray-300 hover:text-white"
                onClick={() => {
                  if (wc) {
                    refreshExplorer(wc);
                  }
                }}
              >
                Refresh
              </button>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-custom">
              {renderTree(buildTree(visiblePaths))}
            </div>
          </div>
          <div
            onMouseDown={handleSidebarResizeStart}
            className="w-1 bg-[#2a2d2e] hover:bg-[#3a3d41] cursor-col-resize transition-colors select-none z-10"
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
                    <div className="flex items-center gap-1 bg-black border border-zinc-700 rounded-full pl-4 pr-1 py-1 min-w-[370px]">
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
                      onClick={() => setVisualEditEnabled((prev) => !prev)}
                      className={`px-3 py-1 flex items-center gap-1 rounded-full text-xs transition-colors ${
                        visualEditEnabled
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

                    {/* <button
                      onClick={handlePreviewOpen}
                      className="p-1 rounded hover:bg-[#2a2d2e] cursor-pointer text-zinc-400 hover:text-white transition-colors"
                      title="Open in new tab"
                    >
                      <ExternalLink size={14} />
                    </button> */}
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
                        {visualEditEnabled && (
                          <div className="absolute inset-0 pointer-events-none">
                            {visualHoverRect && (
                              <div
                                className="absolute border border-dashed border-blue-400/70 bg-blue-400/10"
                                style={{
                                  left: visualHoverRect.x,
                                  top: visualHoverRect.y,
                                  width: visualHoverRect.width,
                                  height: visualHoverRect.height,
                                }}
                              />
                            )}
                            {visualSelectedRect && (
                              <div
                                className="absolute border-2 border-emerald-400/80 bg-emerald-400/10"
                                style={{
                                  left: visualSelectedRect.x,
                                  top: visualSelectedRect.y,
                                  width: visualSelectedRect.width,
                                  height: visualSelectedRect.height,
                                }}
                              >
                                <span className="absolute -top-5 left-0 lowercase px-3 rounded text-xs bg-emerald-500">
                                  {visualSelectedMeta.tag}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                        {/* Visual Edit Controls Popup */}
                        {visualEditEnabled && visualSelectedMeta && (
                          <div
                            ref={popupRef}
                            className="absolute bg-zinc-900 text-zinc-100 border border-zinc-700 rounded-lg p-4 w-[320px] max-h-[40vh] scrollbar-custom overflow-y-auto pointer-events-auto"
                            style={popupStyle}
                          >
                            <div
                              onMouseDown={handlePopupMouseDown}
                              className="flex items-center justify-between text-xs px-4 py-1 bg-zinc-700 rounded-lg lowercase font-semibold text-zinc-200 cursor-move select-none"
                            >
                              <span>{visualSelectedMeta.tag}</span>
                              <span className="text-[10px] text-zinc-300">
                                drag
                              </span>
                            </div>
                            <div className="mt-3 space-y-3">
                              {showTextControls && (
                                <>
                                  <div>
                                    <label className="text-[11px] text-zinc-400">
                                      Text
                                    </label>
                                    <input
                                      value={visualTextValue}
                                      onChange={(e) =>
                                        setVisualTextValue(e.target.value)
                                      }
                                      onBlur={handleVisualTextApply}
                                      className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                    />
                                  </div>
                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label className="text-[11px] text-zinc-400">
                                        Font Size
                                      </label>
                                      <input
                                        value={visualFontSizeValue}
                                        onChange={(e) =>
                                          setVisualFontSizeValue(e.target.value)
                                        }
                                        onBlur={handleVisualFontSizeApply}
                                        className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                      />
                                    </div>
                                    <div>
                                      <label className="text-[11px] text-zinc-400">
                                        Font Weight
                                      </label>
                                      <input
                                        value={visualFontWeightValue}
                                        onChange={(e) =>
                                          setVisualFontWeightValue(
                                            e.target.value,
                                          )
                                        }
                                        onBlur={handleVisualFontWeightApply}
                                        className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                      />
                                    </div>
                                    <div>
                                      <label className="text-[11px] text-zinc-400">
                                        Line Height
                                      </label>
                                      <input
                                        value={visualLineHeightValue}
                                        onChange={(e) =>
                                          setVisualLineHeightValue(
                                            e.target.value,
                                          )
                                        }
                                        onBlur={handleVisualLineHeightApply}
                                        className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                      />
                                    </div>
                                    <div>
                                      <label className="text-[11px] text-zinc-400">
                                        Text Align
                                      </label>
                                      <select
                                        value={visualTextAlignValue}
                                        onChange={(e) => {
                                          setVisualTextAlignValue(
                                            e.target.value,
                                          );
                                          applyStyleValue(
                                            "textAlign",
                                            e.target.value,
                                            { unitType: "raw" },
                                          );
                                        }}
                                        className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                      >
                                        <option value="">auto</option>
                                        <option value="left">left</option>
                                        <option value="center">center</option>
                                        <option value="right">right</option>
                                        <option value="justify">justify</option>
                                      </select>
                                    </div>
                                  </div>
                                  <div>
                                    <label className="text-[11px] text-zinc-400">
                                      Text Color
                                    </label>
                                    <input
                                      value={visualColorValue}
                                      onChange={(e) =>
                                        setVisualColorValue(e.target.value)
                                      }
                                      onBlur={handleVisualColorApply}
                                      className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                    />
                                  </div>
                                </>
                              )}
                              <div>
                                <label className="text-[11px] text-zinc-400">
                                  Background
                                </label>
                                <input
                                  value={visualBackgroundValue}
                                  onChange={(e) =>
                                    setVisualBackgroundValue(e.target.value)
                                  }
                                  onBlur={handleVisualBackgroundApply}
                                  className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="text-[11px] text-zinc-400">
                                    Width
                                  </label>
                                  <input
                                    value={visualWidthValue}
                                    onChange={(e) =>
                                      setVisualWidthValue(e.target.value)
                                    }
                                    onBlur={handleVisualWidthApply}
                                    className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="text-[11px] text-zinc-400">
                                    Height
                                  </label>
                                  <input
                                    value={visualHeightValue}
                                    onChange={(e) =>
                                      setVisualHeightValue(e.target.value)
                                    }
                                    onBlur={handleVisualHeightApply}
                                    className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="text-[11px] text-zinc-400">
                                    Border Radius
                                  </label>
                                  <input
                                    value={visualBorderRadiusValue}
                                    onChange={(e) =>
                                      setVisualBorderRadiusValue(e.target.value)
                                    }
                                    onBlur={handleVisualBorderRadiusApply}
                                    className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="text-[11px] text-zinc-400">
                                    Border Width
                                  </label>
                                  <input
                                    value={visualBorderWidthValue}
                                    onChange={(e) =>
                                      setVisualBorderWidthValue(e.target.value)
                                    }
                                    onBlur={handleVisualBorderWidthApply}
                                    className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                  />
                                </div>
                                <div className="col-span-2">
                                  <label className="text-[11px] text-zinc-400">
                                    Border Color
                                  </label>
                                  <input
                                    value={visualBorderColorValue}
                                    onChange={(e) =>
                                      setVisualBorderColorValue(e.target.value)
                                    }
                                    onBlur={handleVisualBorderColorApply}
                                    className="mt-1 w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                  />
                                </div>
                              </div>
                              <div>
                                <div className="text-[11px] text-zinc-400">
                                  Padding
                                </div>
                                <div className="mt-1 grid grid-cols-4 gap-2">
                                  <input
                                    value={visualPaddingTopValue}
                                    onChange={(e) =>
                                      setVisualPaddingTopValue(e.target.value)
                                    }
                                    onBlur={handleVisualPaddingTopApply}
                                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                  />
                                  <input
                                    value={visualPaddingRightValue}
                                    onChange={(e) =>
                                      setVisualPaddingRightValue(e.target.value)
                                    }
                                    onBlur={handleVisualPaddingRightApply}
                                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                  />
                                  <input
                                    value={visualPaddingBottomValue}
                                    onChange={(e) =>
                                      setVisualPaddingBottomValue(
                                        e.target.value,
                                      )
                                    }
                                    onBlur={handleVisualPaddingBottomApply}
                                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                  />
                                  <input
                                    value={visualPaddingLeftValue}
                                    onChange={(e) =>
                                      setVisualPaddingLeftValue(e.target.value)
                                    }
                                    onBlur={handleVisualPaddingLeftApply}
                                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                  />
                                </div>
                              </div>
                              <div>
                                <div className="text-[11px] text-zinc-400">
                                  Margin
                                </div>
                                <div className="mt-1 grid grid-cols-4 gap-2">
                                  <input
                                    value={visualMarginTopValue}
                                    onChange={(e) =>
                                      setVisualMarginTopValue(e.target.value)
                                    }
                                    onBlur={handleVisualMarginTopApply}
                                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                  />
                                  <input
                                    value={visualMarginRightValue}
                                    onChange={(e) =>
                                      setVisualMarginRightValue(e.target.value)
                                    }
                                    onBlur={handleVisualMarginRightApply}
                                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                  />
                                  <input
                                    value={visualMarginBottomValue}
                                    onChange={(e) =>
                                      setVisualMarginBottomValue(e.target.value)
                                    }
                                    onBlur={handleVisualMarginBottomApply}
                                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                  />
                                  <input
                                    value={visualMarginLeftValue}
                                    onChange={(e) =>
                                      setVisualMarginLeftValue(e.target.value)
                                    }
                                    onBlur={handleVisualMarginLeftApply}
                                    className="w-full bg-zinc-800 text-zinc-100 text-xs rounded px-2 py-1 border border-zinc-700 outline-none"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col min-h-0">
                <div className="h-10 bg-zinc-900 border-b border-zinc-700 flex items-center px-4 py-1">
                  <span className="text-sm text-zinc-400">{selectedFile}</span>
                  <div className="ml-auto"></div>
                </div>
                <div className="flex-1 mt-4 min-h-0">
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
          className="h-1 bg-[#2a2d2e] hover:bg-[#3a3d41] cursor-row-resize transition-colors select-none z-10"
        />
        <div
          className="flex-none shrink-0 flex flex-col bg-[#1e1e1e] transition-[height] duration-200 ease-out"
          style={{ height: terminalHeight }}
        >
          <div className="flex-1 border-t border-[#1e1e1e] flex flex-col min-h-0">
            <div
              onMouseDown={handleTerminalResizeStart}
              className="h-fit bg-black border-y border-zinc-700  flex items-center px-4 py-1 cursor-row-resize select-none"
            >
              <div className="flex gap-2">
                {terminals.map((terminal) => (
                  <button
                    key={terminal.id}
                    onClick={() => setActiveTerminal(terminal.id)}
                    className={`text-xs py-2 px-4 flex items-center gap-1  rounded-full ${
                      activeTerminal === terminal.id
                        ? "bg-[#3a3d41] text-white"
                        : "bg-[#2a2d2e] text-gray-300 hover:text-white"
                    }`}
                  >
                    {terminal.icon}
                    {terminal.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 overflow-hidden  bg-black min-h-0">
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
