import { useState } from 'react';

export default function Joinus() {
  const [formData, setFormData] = useState({
    resume: null,
    source: '',
    dateOfBirth: '18/04/2007',
    fullName: '',
    gender: '',
    country: '',
    contactNumber: '',
    email: '',
    college: '',
    degree: '',
    graduationYear: '',
    allowDataUsage: false
  });

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    
    if (type === 'file') {
      setFormData({ ...formData, [name]: files[0] });
    } else if (type === 'checkbox') {
      setFormData({ ...formData, [name]: checked });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form data submitted:', formData);
    // Add API call here to submit the form data
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-blue-600">
      <div className="bg-white rounded-lg shadow-lg p-8 mx-4 w-full max-w-md">
        <h1 className="text-2xl font-medium mb-6">Let's get started</h1>
        
        <h2 className="text-sm mb-6">
          DEV-BE02 : Software Development Engineer Backend : 
          Intern : Bangalore
        </h2>
        
        <div>
          <div className="mb-4">
            <label className="block mb-1">
              Upload Resume <span className="text-red-500">*</span>
            </label>
            <input
              type="file"
              name="resume"
              onChange={handleChange}
              className="w-full border border-gray-300 rounded p-2"
            />
          </div>
          
          <div className="mb-4">
            <label className="block mb-1">
              Source <span className="text-red-500">*</span>
            </label>
            <select
              name="source"
              value={formData.source}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded p-2"
            >
              <option value="" disabled>Please select an option</option>
              <option value="linkedin">LinkedIn</option>
              <option value="jobPortal">Job Portal</option>
              <option value="referral">Referral</option>
              <option value="other">Other</option>
            </select>
          </div>
          
          <div className="mb-4">
            <label className="block mb-1">
              Date of Birth <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded p-2"
            />
          </div>
          
          <div className="mb-4">
            <label className="block mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter Full Name"
              className="w-full border border-gray-300 rounded p-2"
            />
          </div>
          
          <div className="mb-4">
            <label className="block mb-1">
              Gender <span className="text-red-500">*</span>
            </label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded p-2"
            >
              <option value="" disabled>Please select an option</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="preferNotToSay">Prefer not to say</option>
            </select>
          </div>
          
          <div className="mb-4">
            <label className="block mb-1">
              Country <span className="text-red-500">*</span>
            </label>
            <select
              name="country"
              value={formData.country}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded p-2"
            >
              <option value="" disabled>Please select an option</option>
              <option value="india">India</option>
              <option value="usa">USA</option>
              <option value="uk">UK</option>
              <option value="canada">Canada</option>
              <option value="australia">Australia</option>
              <option value="other">Other</option>
            </select>
          </div>
          
          <div className="mb-4">
            <label className="block mb-1">
              Contact Number <span className="text-red-500">*</span>
            </label>
            <div className="flex">
              <div className="w-16 mr-2">
                <input
                  type="text"
                  value="+91"
                  className="w-full border border-gray-300 rounded p-2 bg-gray-100"
                  readOnly
                />
              </div>
              <input
                type="tel"
                name="contactNumber"
                value={formData.contactNumber}
                onChange={handleChange}
                placeholder="Phone number"
                className="w-full border border-gray-300 rounded p-2"
              />
            </div>
          </div>
          
          <div className="mb-4">
            <label className="block mb-1">
              Email ID <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email ID"
              className="w-full border border-gray-300 rounded p-2"
            />
          </div>
          
          <div className="mb-4">
            <label className="block mb-1">
              College Name <span className="text-red-500">*</span>
            </label>
            <select
              name="college"
              value={formData.college}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded p-2"
            >
              <option value="" disabled>Please select an option</option>
              <option value="iit">IIT</option>
              <option value="nit">NIT</option>
              <option value="bit">BIT</option>
              <option value="other">Other</option>
            </select>
          </div>
          
          <div className="mb-4">
            <label className="block mb-1">
              Undergraduate Degree <span className="text-red-500">*</span>
            </label>
            <select
              name="degree"
              value={formData.degree}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded p-2"
            >
              <option value="" disabled>Please select an option</option>
              <option value="btech">B.Tech</option>
              <option value="be">B.E.</option>
              <option value="bsc">B.Sc.</option>
              <option value="bca">BCA</option>
              <option value="other">Other</option>
            </select>
          </div>
          
          <div className="mb-6">
            <label className="block mb-1">
              Undergraduation Year <span className="text-red-500">*</span>
            </label>
            <select
              name="graduationYear"
              value={formData.graduationYear}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded p-2"
            >
              <option value="" disabled>Please select an option</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
              <option value="2022">2022</option>
              <option value="2021">2021</option>
            </select>
          </div>
          
          <div className="mb-6">
            <label className="flex items-center">
              <input
                type="checkbox"
                name="allowDataUsage"
                checked={formData.allowDataUsage}
                onChange={handleChange}
                className="mr-2"
              />
              <span className="text-sm">
                Allow Juspipy to use this data for managing your application.
              </span>
            </label>
          </div>
          
          <button
            onClick={handleSubmit}
            className="bg-gray-200 text-gray-700 py-2 px-6 rounded hover:bg-gray-300 transition duration-200"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}