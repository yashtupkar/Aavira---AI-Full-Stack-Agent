import { useState } from "react";
import { motion } from "framer-motion";

export default function ProfileForm() {
  const [progress, setProgress] = useState(70);
  const [formData, setFormData] = useState({
    name: "Karen Doe",
    dob: "8/7/2022",
    nationality: "",
    idType: "",
    mobile: "+0123 456 789",
    email: "karen_doe@j",
    address: "Your Address",
    location: "Your Location",
    resume: null,
    photo: null,
  });

  const [activeSection, setActiveSection] = useState("personal");

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData({
      ...formData,
      [name]: files ? files[0] : value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form submitted:", formData);
  };

  return (
    <div className="min-h-screen mt-16 bg-gray-900 text-gray-100 p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto bg-gray-800 rounded-xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-700">
          <h1 className="text-2xl font-bold">Profile</h1>
          <div className="flex justify-between items-center mt-2">
            <div className="text-blue-400">Progress: {progress}% Complete</div>
            <div className="text-gray-400 text-sm">
              Last Updated: August 8, 2022
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-gray-700 rounded-full h-2.5 mt-4">
            <div
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Sections */}
        <div className="flex flex-col md:flex-row">
          {/* Sidebar */}
          <div className="w-full md:w-48 bg-gray-800 border-r border-gray-700">
            <motion.button
              whileHover={{ backgroundColor: "rgba(17, 24, 39, 0.8)" }}
              onClick={() => setActiveSection("personal")}
              className={`w-full text-left px-6 py-3 ${
                activeSection === "personal"
                  ? "bg-gray-700 text-blue-400"
                  : "text-gray-300"
              }`}
            >
              Personal <span className="float-right">9%</span>
            </motion.button>
            <motion.button
              whileHover={{ backgroundColor: "rgba(17, 24, 39, 0.8)" }}
              onClick={() => setActiveSection("experience")}
              className={`w-full text-left px-6 py-3 ${
                activeSection === "experience"
                  ? "bg-gray-700 text-blue-400"
                  : "text-gray-300"
              }`}
            >
              Experience <span className="float-right">19%</span>
            </motion.button>
            <motion.button
              whileHover={{ backgroundColor: "rgba(17, 24, 39, 0.8)" }}
              onClick={() => setActiveSection("education")}
              className={`w-full text-left px-6 py-3 ${
                activeSection === "education"
                  ? "bg-gray-700 text-blue-400"
                  : "text-green-400"
              }`}
            >
              Education <span className="float-right">100%</span>
            </motion.button>
            <motion.button
              whileHover={{ backgroundColor: "rgba(17, 24, 39, 0.8)" }}
              onClick={() => setActiveSection("skills")}
              className={`w-full text-left px-6 py-3 ${
                activeSection === "skills"
                  ? "bg-gray-700 text-blue-400"
                  : "text-yellow-400"
              }`}
            >
              Skills <span className="float-right">80%</span>
            </motion.button>
          </div>

          {/* Main Form */}
          <div className="flex-1 p-6">
            {activeSection === "personal" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-xl font-semibold mb-6">
                  Personal Information
                </h2>

                <form onSubmit={handleSubmit}>
                  <div className="space-y-6">
                    {/* Name */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">
                          Name*
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">
                          Date of Birth*
                        </label>
                        <input
                          type="text"
                          name="dob"
                          value={formData.dob}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200"
                        />
                      </div>
                    </div>

                    {/* Nationality */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">
                          Nationality*
                        </label>
                        <select
                          name="nationality"
                          value={formData.nationality}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200"
                        >
                          <option value="">Select Nationality</option>
                          <option value="us">United States</option>
                          <option value="uk">United Kingdom</option>
                          <option value="ca">Canada</option>
                          <option value="au">Australia</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">
                          Identification Type*
                        </label>
                        <select
                          name="idType"
                          value={formData.idType}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200"
                        >
                          <option value="">Type</option>
                          <option value="passport">Passport</option>
                          <option value="id">National ID</option>
                          <option value="license">Driver's License</option>
                        </select>
                      </div>
                    </div>

                    {/* Contact */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">
                          Mobile*
                        </label>
                        <input
                          type="text"
                          name="mobile"
                          value={formData.mobile}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">
                          Email*
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200"
                        />
                      </div>
                    </div>

                    {/* Address */}
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">
                        Address
                      </label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200"
                      />
                    </div>

                    {/* Location */}
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">
                        Location
                      </label>
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition duration-200"
                      />
                    </div>

                    {/* File Uploads */}
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-3">
                          Upload Resume*
                        </label>
                        <motion.div
                          whileHover={{ scale: 1.01 }}
                          className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 transition duration-200"
                        >
                          <div className="flex flex-col items-center justify-center">
                            <svg
                              className="w-10 h-10 text-gray-400 mb-2"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                              ></path>
                            </svg>
                            <p className="text-gray-400">
                              <span className="text-blue-400 font-medium">
                                Drop files here
                              </span>{" "}
                              or{" "}
                              <span className="text-blue-400 font-medium">
                                browse
                              </span>
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              Max file size 4 mb (pdf, docs)
                            </p>
                          </div>
                          <input
                            type="file"
                            name="resume"
                            onChange={handleChange}
                            className="hidden"
                          />
                        </motion.div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-3">
                          Upload Photo
                        </label>
                        <motion.div
                          whileHover={{ scale: 1.01 }}
                          className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 transition duration-200"
                        >
                          <div className="flex flex-col items-center justify-center">
                            <svg
                              className="w-10 h-10 text-gray-400 mb-2"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                              ></path>
                            </svg>
                            <p className="text-gray-400">
                              <span className="text-blue-400 font-medium">
                                Drop files here
                              </span>{" "}
                              or{" "}
                              <span className="text-blue-400 font-medium">
                                browse
                              </span>
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              Max file size 4 mb (jpg, png)
                            </p>
                          </div>
                          <input
                            type="file"
                            name="photo"
                            onChange={handleChange}
                            className="hidden"
                          />
                        </motion.div>
                      </div>
                    </div>

                    {/* Recently Uploaded */}
                    <div>
                      <h3 className="text-sm font-medium text-gray-400 mb-3">
                        Recently Uploaded
                      </h3>
                      <div className="space-y-2">
                        {[
                          "john_resume.pdf",
                          "my_resume.pdf",
                          "john_cv.pdf",
                        ].map((file, index) => (
                          <motion.div
                            key={index}
                            whileHover={{ x: 5 }}
                            className="flex justify-between items-center bg-gray-700 p-3 rounded-lg"
                          >
                            <span className="text-gray-300">{file}</span>
                            <span className="text-xs text-gray-500">
                              {index === 0
                                ? "20 mb"
                                : index === 1
                                ? "1.4 mb"
                                : "1.7 mb"}
                            </span>
                          </motion.div>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="text-blue-400 text-sm mt-2 hover:underline"
                      >
                        View All
                      </button>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-4">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800"
                      >
                        Save Changes
                      </motion.button>
                    </div>
                  </div>
                </form>
              </motion.div>
            )}

            {activeSection !== "personal" && (
              <div className="flex items-center justify-center h-64">
                <p className="text-gray-400">Section coming soon</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
