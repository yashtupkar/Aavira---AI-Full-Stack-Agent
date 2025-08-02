import React from "react";

const teamMembers = {
  founders: [
    { id: 1, name: "John Doe", role: "CEO", initials: "JD", color: "blue" },
    {
      id: 2,
      name: "Alice Smith",
      role: "CTO",
      initials: "AS",
      color: "purple",
    },
  ],
  developers: [
    {
      id: 3,
      name: "Mike Johnson",
      role: "Frontend Lead",
      initials: "MJ",
      color: "green",
    },
    {
      id: 4,
      name: "Sarah Brown",
      role: "Backend Dev",
      initials: "SB",
      color: "green",
    },
  ],
  designers: [
    {
      id: 5,
      name: "David Wilson",
      role: "UI/UX Designer",
      initials: "DW",
      color: "yellow",
    },
  ],
};

function TeamHierarchy() {
  return (
    <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-4">
      <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
        Team Hierarchy
      </h2>

      <div className="space-y-4">
        {/* Founders */}
        <div className="border-l-4 border-blue-500 pl-3">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white">
            Founders
          </h3>
          <ul className="mt-2 space-y-2">
            {teamMembers.founders.map((member) => (
              <li key={member.id} className="flex items-center">
                <div
                  className={`flex-shrink-0 h-8 w-8 rounded-full bg-${member.color}-100 dark:bg-${member.color}-900 flex items-center justify-center`}
                >
                  <span
                    className={`text-${member.color}-600 dark:text-${member.color}-300 font-medium`}
                  >
                    {member.initials}
                  </span>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {member.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {member.role}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Developers */}
        <div className="border-l-4 border-green-500 pl-3">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white">
            Developers
          </h3>
          <ul className="mt-2 space-y-2">
            {teamMembers.developers.map((member) => (
              <li key={member.id} className="flex items-center">
                <div
                  className={`flex-shrink-0 h-8 w-8 rounded-full bg-${member.color}-100 dark:bg-${member.color}-900 flex items-center justify-center`}
                >
                  <span
                    className={`text-${member.color}-600 dark:text-${member.color}-300 font-medium`}
                  >
                    {member.initials}
                  </span>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {member.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {member.role}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Designers */}
        <div className="border-l-4 border-yellow-500 pl-3">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white">
            Designers
          </h3>
          <ul className="mt-2 space-y-2">
            {teamMembers.designers.map((member) => (
              <li key={member.id} className="flex items-center">
                <div
                  className={`flex-shrink-0 h-8 w-8 rounded-full bg-${member.color}-100 dark:bg-${member.color}-900 flex items-center justify-center`}
                >
                  <span
                    className={`text-${member.color}-600 dark:text-${member.color}-300 font-medium`}
                  >
                    {member.initials}
                  </span>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {member.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {member.role}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Add New Member Button */}
        <button className="w-full mt-4 flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600">
          Add Team Member
        </button>
      </div>
    </div>
  );
}

export default TeamHierarchy;
