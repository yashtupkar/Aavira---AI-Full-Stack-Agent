import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Search, File, X, ArrowDown, ArrowUp, Command } from 'lucide-react';
import { getFilename } from './utils/fileUtils';

const FileSearch = ({ files, isOpen, onClose, onFileSelect }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [searchResults, setSearchResults] = useState([]);
  const inputRef = useRef(null);

  // Filter files based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const query = searchQuery.toLowerCase();
    const results = Object.keys(files)
      .filter((path) => {
        const filename = getFilename(path);
        return filename.toLowerCase().includes(query);
      })
      .map((path) => ({
        path,
        filename: getFilename(path),
      }))
      .slice(0, 10); // Limit to 10 results

    setSearchResults(results);
    setSelectedIndex(0);
  }, [searchQuery, files]);

  // Focus input when dialog opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Handle keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < searchResults.length - 1 ? prev + 1 : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev > 0 ? prev - 1 : searchResults.length - 1
        );
      } else if (e.key === 'Enter' && searchResults[selectedIndex]) {
        e.preventDefault();
        handleFileSelect(searchResults[selectedIndex].path);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, searchResults, selectedIndex, onClose]);

  const handleFileSelect = useCallback(
    (path) => {
      if (onFileSelect) {
        onFileSelect(path);
      }
      onClose();
      setSearchQuery('');
    },
    [onFileSelect, onClose]
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-start justify-center pt-32 z-50">
      <div className="bg-zinc-900 rounded-lg shadow-xl w-full max-w-2xl border border-zinc-800">
        {/* Header */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-800">
          <Search size={18} className="text-zinc-400" />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search files... (Ctrl+P)"
            className="flex-1 bg-transparent text-white placeholder-zinc-500 outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 hover:bg-zinc-800 rounded text-zinc-400 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto bg-zinc-950">
          {searchQuery && searchResults.length === 0 && (
            <div className="px-4 py-8 text-center text-zinc-400">
              No files found
            </div>
          )}

          {searchQuery && searchResults.length > 0 && (
            <div className="py-2">
              {searchResults.map((result, index) => (
                <button
                  key={result.path}
                  onClick={() => handleFileSelect(result.path)}
                  className={`w-full flex items-center gap-3 px-4 py-2 hover:bg-zinc-800 transition-colors ${
                    index === selectedIndex ? 'bg-zinc-800' : ''
                  }`}
                >
                  <File size={16} className="text-zinc-400" />
                  <div className="flex-1 text-left">
                    <div className="text-white text-sm">{result.filename}</div>
                    <div className="text-zinc-500 text-xs">{result.path}</div>
                  </div>
                  {index === selectedIndex && (
                    <div className="flex items-center gap-1 text-xs text-zinc-500">
                      <kbd className="px-2 py-1 bg-zinc-800 border border-zinc-700 rounded">Enter</kbd>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          {!searchQuery && (
            <div className="px-4 py-8 text-center text-zinc-400">
              <div className="mb-4">
                <Command size={32} className="mx-auto mb-2 text-zinc-500" />
                <p className="text-sm">Start typing to search files</p>
              </div>
              <div className="text-xs text-zinc-500 space-y-1">
                <p>↑↓ to navigate</p>
                <p>Enter to open</p>
                <p>Esc to close</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {searchResults.length > 0 && (
          <div className="px-4 py-2 border-t border-zinc-800 text-xs text-zinc-500 flex items-center justify-between bg-zinc-900">
            <span>{searchResults.length} file(s) found</span>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <ArrowUp size={12} />
                <ArrowDown size={12} />
                Navigate
              </span>
              <span>Enter to open</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileSearch;

