import React from "react";

function EmailComposer() {
  const handleSendEmail = (e) => {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    const emailData = Object.fromEntries(formData.entries());
    // In a real app, you would handle sending the email here
    console.log("Email sent:", emailData);
    form.reset();
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-medium text-gray-900 dark:text-white">
          Send Email
        </h2>
      </div>
      <div className="p-4">
        <form onSubmit={handleSendEmail} className="space-y-4">
          <div>
            <label
              htmlFor="email-to"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              To
            </label>
            <select
              id="email-to"
              name="recipient"
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white sm:text-sm"
              required
            >
              <option value="">Select recipient</option>
              <option value="entire-team">Entire Team</option>
              <option value="founders">Founders</option>
              <option value="developers">Developers</option>
              <option value="designers">Designers</option>
              <option value="john-doe">John Doe</option>
              <option value="alice-smith">Alice Smith</option>
              <option value="mike-johnson">Mike Johnson</option>
              <option value="sarah-brown">Sarah Brown</option>
              <option value="david-wilson">David Wilson</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="email-subject"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Subject
            </label>
            <input
              type="text"
              id="email-subject"
              name="subject"
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white sm:text-sm"
              required
            />
          </div>
          <div>
            <label
              htmlFor="email-message"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Message
            </label>
            <textarea
              id="email-message"
              name="message"
              rows="5"
              className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white sm:text-sm"
              required
            ></textarea>
          </div>
          <div>
            <button
              type="submit"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              Send Email
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EmailComposer;
