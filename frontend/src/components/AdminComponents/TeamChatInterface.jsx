import React from "react";

const messages = [
  {
    id: 1,
    sender: "John Doe",
    initials: "JD",
    time: "10:30 AM",
    content:
      "Team, we need to discuss the Q2 roadmap. Please review the documents I shared.",
    color: "blue",
  },
  {
    id: 2,
    sender: "Sarah Brown",
    initials: "SB",
    time: "10:32 AM",
    content: "I've reviewed them. The backend timeline looks achievable.",
    color: "green",
  },
];

function ChatInterface() {
  const handleSendMessage = (e) => {
    e.preventDefault();
    const messageInput = document.getElementById("chat-message");
    // In a real app, you would handle sending the message here
    console.log("Message sent:", messageInput.value);
    messageInput.value = "";
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-medium text-gray-900 dark:text-white">
          Team Chat
        </h2>
      </div>
      <div className="h-64 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div key={message.id} className="flex items-start">
            <div
              className={`flex-shrink-0 h-8 w-8 rounded-full bg-${message.color}-100 dark:bg-${message.color}-900 flex items-center justify-center`}
            >
              <span
                className={`text-${message.color}-600 dark:text-${message.color}-300 font-medium`}
              >
                {message.initials}
              </span>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {message.sender}{" "}
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {message.time}
                </span>
              </p>
              <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                {message.content}
              </p>
            </div>
          </div>
        ))}

        {/* Message input */}
        <div className="mt-4 border-t border-gray-200 dark:border-gray-700 pt-4">
          <form onSubmit={handleSendMessage} className="flex space-x-2">
            <input
              type="text"
              id="chat-message"
              className="flex-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white sm:text-sm"
              placeholder="Type a message..."
              required
            />
            <button
              type="submit"
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ChatInterface;
