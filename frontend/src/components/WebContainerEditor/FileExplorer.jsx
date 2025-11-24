import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Folder, FolderOpen, File, Plus, Trash2, Edit2, MoreVertical } from 'lucide-react';
import { buildFileTree, treeToArray, normalizePath } from './utils/fileUtils';

const FileExplorer = ({
  files,
  activeFile,
  onFileSelect,
  onFileCreate,
  onFileDelete,
  onFileRename,
  onFolderCreate,
  webContainer,
}) => {
  const [expandedFolders, setExpandedFolders] = useState(new Set());
  
  // Expand root folder and all top-level folders by default
  useEffect(() => {
    if (!files || Object.keys(files).length === 0) {
      setExpandedFolders(new Set(['/']));
      return;
    }

    const defaultExpanded = new Set(['/']);
    // Expand all top-level folders
    Object.keys(files).forEach((path) => {
      if (path && path.startsWith('/')) {
        const parts = path.split('/').filter(Boolean);
        if (parts.length > 1) {
          defaultExpanded.add(`/${parts[0]}`);
        }
      }
    });
    setExpandedFolders(defaultExpanded);
  }, [files]);
  const [contextMenu, setContextMenu] = useState(null);
  const [renamingItem, setRenamingItem] = useState(null);
  const [newItemName, setNewItemName] = useState('');

  const tree = useMemo(() => buildFileTree(files || {}), [files]);
  const treeArray = useMemo(() => treeToArray(tree), [tree]);

  const toggleFolder = useCallback((path) => {
    setExpandedFolders((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(path)) {
        newSet.delete(path);
      } else {
        newSet.add(path);
      }
      return newSet;
    });
  }, []);

  const handleContextMenu = useCallback((e, item) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      item,
    });
  }, []);

  const handleCreateFile = useCallback(
    async (parentPath = '/') => {
      const name = prompt('Enter file name:');
      if (name && onFileCreate) {
        const path = parentPath === '/' ? `/${name}` : `${parentPath}/${name}`;
        await onFileCreate(path, '');
        setExpandedFolders((prev) => new Set(prev).add(parentPath));
      }
      setContextMenu(null);
    },
    [onFileCreate]
  );

  const handleCreateFolder = useCallback(
    async (parentPath = '/') => {
      const name = prompt('Enter folder name:');
      if (name && onFolderCreate) {
        const path = parentPath === '/' ? `/${name}` : `${parentPath}/${name}`;
        await onFolderCreate(path);
        setExpandedFolders((prev) => new Set(prev).add(parentPath).add(path));
      }
      setContextMenu(null);
    },
    [onFolderCreate]
  );

  const handleDelete = useCallback(
    async (path) => {
      if (window.confirm(`Are you sure you want to delete ${path}?`)) {
        if (onFileDelete) {
          await onFileDelete(path);
        }
      }
      setContextMenu(null);
    },
    [onFileDelete]
  );

  const handleRename = useCallback(
    async (oldPath, newPath) => {
      if (onFileRename) {
        await onFileRename(oldPath, newPath);
      }
      setRenamingItem(null);
      setNewItemName('');
    },
    [onFileRename]
  );

  const startRename = useCallback((item) => {
    setRenamingItem(item.path);
    setNewItemName(item.name);
    setContextMenu(null);
  }, []);

  useEffect(() => {
    const handleClick = () => {
      setContextMenu(null);
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const renderItem = (item) => {
    const isExpanded = expandedFolders.has(item.path);
    const isActive = activeFile === item.path;
    const isRenaming = renamingItem === item.path;

    if (item.type === 'folder') {
      return (
        <div
          key={item.path}
          className={`flex items-center py-1 px-2 hover:bg-zinc-800 cursor-pointer transition-colors ${
            isActive ? 'bg-zinc-700' : ''
          }`}
          style={{ paddingLeft: `${item.level * 16 + 8}px` }}
          onContextMenu={(e) => handleContextMenu(e, item)}
        >
          <button
            onClick={() => toggleFolder(item.path)}
            className="mr-2 flex items-center"
          >
            {isExpanded ? (
              <FolderOpen size={16} className="text-blue-400" />
            ) : (
              <Folder size={16} className="text-blue-400" />
            )}
          </button>
          {isRenaming ? (
            <input
              type="text"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              onBlur={() => {
                if (newItemName && newItemName !== item.name) {
                  const newPath = item.path.replace(item.name, newItemName);
                  handleRename(item.path, newPath);
                } else {
                  setRenamingItem(null);
                  setNewItemName('');
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (newItemName && newItemName !== item.name) {
                    const newPath = item.path.replace(item.name, newItemName);
                    handleRename(item.path, newPath);
                  }
                } else if (e.key === 'Escape') {
                  setRenamingItem(null);
                  setNewItemName('');
                }
              }}
              autoFocus
              className="flex-1 bg-zinc-800 text-white px-2 py-1 rounded border border-zinc-700"
            />
          ) : (
            <>
              <span
                className="flex-1 text-sm text-zinc-300"
                onClick={() => toggleFolder(item.path)}
              >
                {item.name}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleContextMenu(e, item);
                }}
                className="opacity-0 group-hover:opacity-100 p-1"
              >
                <MoreVertical size={14} className="text-zinc-400" />
              </button>
            </>
          )}
        </div>
      );
    } else {
      return (
        <div
          key={item.path}
          className={`flex items-center py-1 px-2 hover:bg-gray-700 cursor-pointer group ${
            isActive ? 'bg-gray-600' : ''
          }`}
          style={{ paddingLeft: `${item.level * 16 + 8}px` }}
          onClick={() => onFileSelect && onFileSelect(item.path)}
          onContextMenu={(e) => handleContextMenu(e, item)}
        >
          <File size={16} className="mr-2 text-zinc-400" />
          {isRenaming ? (
            <input
              type="text"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              onBlur={() => {
                if (newItemName && newItemName !== item.name) {
                  const newPath = item.path.replace(item.name, newItemName);
                  handleRename(item.path, newPath);
                } else {
                  setRenamingItem(null);
                  setNewItemName('');
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (newItemName && newItemName !== item.name) {
                    const newPath = item.path.replace(item.name, newItemName);
                    handleRename(item.path, newPath);
                  }
                } else if (e.key === 'Escape') {
                  setRenamingItem(null);
                  setNewItemName('');
                }
              }}
              autoFocus
              className="flex-1 bg-zinc-800 text-white px-2 py-1 rounded border border-zinc-700"
            />
          ) : (
            <>
              <span className="flex-1 text-sm text-gray-300">{item.name}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleContextMenu(e, item);
                }}
                className="opacity-0 group-hover:opacity-100 p-1"
              >
                <MoreVertical size={14} className="text-zinc-400" />
              </button>
            </>
          )}
        </div>
      );
    }
  };

  return (
    <div className="h-full bg-zinc-950 text-white flex flex-col">
      <div className="p-2 border-b border-zinc-800 flex items-center justify-between">
        <span className="text-xs font-semibold text-zinc-400">EXPLORER</span>
        <div className="flex gap-1">
          <button
            onClick={() => handleCreateFile('/')}
            className="p-1 hover:bg-zinc-800 rounded transition-colors"
            title="New File"
          >
            <Plus size={14} />
          </button>
          <button
            onClick={() => handleCreateFolder('/')}
            className="p-1 hover:bg-zinc-800 rounded transition-colors"
            title="New Folder"
          >
            <Folder size={14} />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {treeArray
          .filter((item) => {
            // Filter out children of collapsed folders
            if (item.level === 0) return true;
            
            // Check if all parent folders are expanded
            const pathParts = item.path.split('/').filter(Boolean);
            for (let i = 1; i < pathParts.length; i++) {
              const parentPath = '/' + pathParts.slice(0, i).join('/');
              if (!expandedFolders.has(parentPath)) {
                return false;
              }
            }
            return true;
          })
          .map((item) => renderItem(item))}
      </div>
      {contextMenu && (
        <div
          className="fixed bg-zinc-900 border border-zinc-800 rounded shadow-lg z-50"
          style={{
            left: contextMenu.x,
            top: contextMenu.y,
          }}
        >
          <div className="py-1">
            {contextMenu.item.type === 'folder' ? (
              <>
                <button
                  onClick={() => handleCreateFile(contextMenu.item.path)}
                  className="w-full px-4 py-2 text-left text-sm text-zinc-300 hover:bg-zinc-800 flex items-center gap-2 transition-colors"
                >
                  <File size={14} />
                  New File
                </button>
                <button
                  onClick={() => handleCreateFolder(contextMenu.item.path)}
                  className="w-full px-4 py-2 text-left text-sm text-zinc-300 hover:bg-zinc-800 flex items-center gap-2 transition-colors"
                >
                  <Folder size={14} />
                  New Folder
                </button>
                <div className="border-t border-zinc-800 my-1" />
              </>
            ) : (
              <>
                <button
                  onClick={() => handleCreateFile(contextMenu.item.path.split('/').slice(0, -1).join('/') || '/')}
                  className="w-full px-4 py-2 text-left text-sm text-zinc-300 hover:bg-zinc-800 flex items-center gap-2 transition-colors"
                >
                  <File size={14} />
                  New File
                </button>
                <div className="border-t border-zinc-800 my-1" />
              </>
            )}
            <button
              onClick={() => startRename(contextMenu.item)}
              className="w-full px-4 py-2 text-left text-sm text-gray-300 hover:bg-gray-700 flex items-center gap-2"
            >
              <Edit2 size={14} />
              Rename
            </button>
            <button
              onClick={() => handleDelete(contextMenu.item.path)}
              className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-zinc-800 flex items-center gap-2 transition-colors"
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileExplorer;

