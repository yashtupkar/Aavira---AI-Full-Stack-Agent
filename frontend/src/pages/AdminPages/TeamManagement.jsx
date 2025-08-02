import React from "react";
import TeamHierarchy from "../../components/AdminComponents/TeamHirarchy";
import ChatInterface from "../../components/AdminComponents/TeamChatInterface";
import TeamTaskManagement from "../../components/AdminComponents/TeamTaskManagement";
import EmailComposer from "../../components/AdminComponents/EmailComposer";



function TeamManagementPanal() {
  return (
    <div className="min-h-full bg-gray-50 dark:bg-gray-900">
   
      <div className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1">
              <TeamHierarchy />
            </div>
            <div className="lg:col-span-3 space-y-6">
              <ChatInterface />
              <TeamTaskManagement />
              <EmailComposer/>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TeamManagementPanal;
