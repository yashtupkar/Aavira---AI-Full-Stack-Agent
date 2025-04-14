import { useState } from 'react';

const ProfileSettings = () => {
  const [profileData, setProfileData] = useState({
    username: '',
    name: '',
    description: '',
    email: '',
    phone: '',
    notifications: true
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProfileData(prevState => ({
      ...prevState,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    console.log('Profile data saved:', profileData)
  };

  return (
    <div className="min-h-screen bg-black text-white p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Name</h1>
        <p className="text-gray-300">Membership: Premium </p>
      </div>

      <hr className="border-gray-800 my-6" />

      {/* Navigation Tabs */}
      <div className="flex gap-4 mb-8">
        <button className="flex items-center bg-gray-800 text-white px-4 py-2 rounded-md">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
          </svg>
          Profile
        </button>
        <button className="flex items-center text-gray-400 px-4 py-2 rounded-md hover:bg-gray-800">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
          </svg>
          Account Settings
        </button>
        <button className="flex items-center text-gray-400 px-4 py-2 rounded-md hover:bg-gray-800">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
          </svg>
          Plans & Billing
        </button>
      </div>

      {/* Profile Picture */}
      <div className="mb-8">
        <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-700 mb-4">
          <img src="/api/placeholder/96/96" alt="Profile" className="w-full h-full object-cover" />
        </div>
        <p className="text-lg font-medium">Username</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSave}>
        <div className="space-y-6 max-w-2xl">
          {/* Username Block */}
          <div className="p-6 border border-gray-700 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">Username</h3>
            <div>
              <label htmlFor="username" className="sr-only">Username</label>
              <div className="flex">
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={profileData.username}
                  onChange={handleChange}
                  className="flex-grow bg-black border border-gray-700 rounded-md p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Username"
                />
                <button 
                  type="button" 
                  className="ml-3 bg-white text-black px-4 py-2 rounded-md hover:bg-gray-200 transition-colors"
                >
                  Set Username
                </button>
              </div>
              <p className="text-gray-400 text-sm mt-2">
                This is your public username, and address for your profile: devplex.dev/@{profileData.username}
              </p>
            </div>
          </div>

          {/* Name Block */}
          <div className="p-6 border border-gray-700 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">Name</h3>
            <div>
              <label htmlFor="name" className="block text-white mb-2">Display Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={profileData.name}
                onChange={handleChange}
                className="w-full bg-black border border-gray-700 rounded-md p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Your name"
              />
            </div>
          </div>

          {/* Description Block */}
          <div className="p-6 border border-gray-700 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">Bio</h3>
            <div>
              <label htmlFor="description" className="block text-white mb-2">Description</label>
              <textarea
                id="description"
                name="description"
                value={profileData.description}
                onChange={handleChange}
                rows="3"
                className="w-full bg-black border border-gray-700 rounded-md p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="A short bio"
              />
            </div>
          </div>

          {/* Contact Information Block */}
          <div className="p-6 border border-gray-700 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">Contact Information</h3>
            
            {/* Email */}
            <div className="mb-4">
              <label htmlFor="email" className="block text-white mb-2">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={profileData.email}
                onChange={handleChange}
                className="w-full bg-black border border-gray-700 rounded-md p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="your@email.com"
              />
            </div>
            
            {/* Phone */}
            <div className="mb-4">
              <label htmlFor="phone" className="block text-white mb-2">Phone</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={profileData.phone}
                onChange={handleChange}
                className="w-full bg-black border border-gray-700 rounded-md p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Your phone number"
              />
            </div>
            
            
          </div>

          {/* Notifications Block */}
          <div className="p-6 border border-gray-700 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">Notifications</h3>
            <div className="flex items-center mb-4">
              <div className="mr-8">
                <label className="block text-white mb-2">Receive notifications?</label>
                <div className="flex space-x-4">
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      name="notifications"
                      checked={profileData.notifications}
                      onChange={() => setProfileData(prev => ({ ...prev, notifications: true }))}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-700"
                    />
                    <span className="ml-2">Yes</span>
                  </label>
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      name="notifications"
                      checked={!profileData.notifications}
                      onChange={() => setProfileData(prev => ({ ...prev, notifications: false }))}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-700"
                    />
                    <span className="ml-2">No</span>
                  </label>
                </div>
              </div>
            </div>
          </div>


          {/* Save Button */}
          <div>
            <button
              type="submit"
              className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-md transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProfileSettings;