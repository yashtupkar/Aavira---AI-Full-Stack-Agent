import React, { createContext, useContext, useState } from "react";

const WorkspaceNavContext = createContext(null);

export const WorkspaceNavProvider = ({ children }) => {
  const [activeTab, setActiveTab] = useState("code");
  const [onRefresh, setOnRefresh] = useState(null);

  const value = {
    activeTab,
    setActiveTab,
    onRefresh,
    setOnRefresh,
  };

  return (
    <WorkspaceNavContext.Provider value={value}>
      {children}
    </WorkspaceNavContext.Provider>
  );
};

export const useWorkspaceNav = () => {
  const context = useContext(WorkspaceNavContext);
  if (!context) {
    return null;
  }
  return context;
};
