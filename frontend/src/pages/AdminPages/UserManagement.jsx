import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Mail,
  Crown,
  User
} from 'lucide-react';

const UserManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPlan, setFilterPlan] = useState('All');
  const [selectedUsers, setSelectedUsers] = useState([]);

  const users = [
    {
      id: '1',
      name: 'Sarah Johnson',
      email: 'sarah.johnson@email.com',
      plan: 'Pro',
      status: 'Active',
      joinDate: '2024-01-15',
      lastActive: '2 hours ago',
      websitesCount: 5
    },
    {
      id: '2',
      name: 'Mike Chen',
      email: 'mike.chen@email.com',
      plan: 'Enterprise',
      status: 'Active',
      joinDate: '2023-11-20',
      lastActive: '1 day ago',
      websitesCount: 12
    },
    {
      id: '3',
      name: 'Emma Davis',
      email: 'emma.davis@email.com',
      plan: 'Free',
      status: 'Active',
      joinDate: '2024-02-08',
      lastActive: '5 minutes ago',
      websitesCount: 2
    },
    {
      id: '4',
      name: 'Alex Turner',
      email: 'alex.turner@email.com',
      plan: 'Pro',
      status: 'Inactive',
      joinDate: '2023-12-10',
      lastActive: '3 days ago',
      websitesCount: 8
    },
    {
      id: '5',
      name: 'Lisa Wong',
      email: 'lisa.wong@email.com',
      plan: 'Free',
      status: 'Suspended',
      joinDate: '2024-01-30',
      lastActive: '1 week ago',
      websitesCount: 1
    }
  ];

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPlan = filterPlan === 'All' || user.plan === filterPlan;
    return matchesSearch && matchesPlan;
  });

  const getPlanIcon = (plan) => {
    switch (plan) {
      case 'Enterprise':
        return <Crown className="text-yellow-400" size={16} />;
      case 'Pro':
        return <User className="text-purple-400" size={16} />;
      default:
        return <User className="text-gray-400" size={16} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-green-500';
      case 'Inactive':
        return 'bg-yellow-500';
      case 'Suspended':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">User Management</h1>
          <p className="text-gray-400 mt-2">Manage and monitor all DevPlex AI users</p>
        </div>
        <button className="px-6 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:shadow-lg transition-all duration-200">
          <Plus size={16} className="inline mr-2" />
          Add User
        </button>
      </div>

      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 mb-6">
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <select
              value={filterPlan}
              onChange={(e) => setFilterPlan(e.target.value)}
              className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="All">All Plans</option>
              <option value="Free">Free</option>
              <option value="Pro">Pro</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <button className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors">
              <Filter size={16} className="inline mr-2" />
              Filter
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left py-3 px-4 text-gray-400 font-medium">
                  <input type="checkbox" className="rounded" />
                </th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">User</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Plan</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Websites</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Last Active</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-gray-700 hover:bg-gray-700/50 transition-colors">
                  <td className="py-4 px-4">
                    <input type="checkbox" className="rounded" />
                  </td>
                  <td className="py-4 px-4">
                    <div>
                      <p className="text-white font-medium">{user.name}</p>
                      <p className="text-gray-400 text-sm">{user.email}</p>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      {getPlanIcon(user.plan)}
                      <span className="text-white">{user.plan}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${getStatusColor(user.status)}`}></div>
                      <span className="text-white">{user.status}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-white">{user.websitesCount}</td>
                  <td className="py-4 px-4 text-gray-400">{user.lastActive}</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <button className="p-2 text-gray-400 hover:text-white hover:bg-gray-600 rounded-lg transition-colors">
                        <Edit size={16} />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-blue-400 hover:bg-gray-600 rounded-lg transition-colors">
                        <Mail size={16} />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-600 rounded-lg transition-colors">
                        <Trash2 size={16} />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-white hover:bg-gray-600 rounded-lg transition-colors">
                        <MoreVertical size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-700">
          <p className="text-gray-400">
            Showing {filteredUsers.length} of {users.length} users
          </p>
          <div className="flex items-center space-x-2">
            <button className="px-3 py-1 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors">
              Previous
            </button>
            <button className="px-3 py-1 bg-purple-500 text-white rounded">1</button>
            <button className="px-3 py-1 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors">2</button>
            <button className="px-3 py-1 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors">3</button>
            <button className="px-3 py-1 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;