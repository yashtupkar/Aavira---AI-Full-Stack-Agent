import { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";

const CalendarTimeline = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [view, setView] = useState("week");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: "",
    date: "",
    time: "",
    category: "work", 
    description: "",
  });
  const [searchTerm, setSearchTerm] = useState("");

  // Toggle dark mode
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  // Generate days for the current view
  const getDays = () => {
    const days = [];
    const startDate = new Date(currentDate);

    if (view === "day") {
      days.push(new Date(startDate));
    } else if (view === "week") {
      startDate.setDate(startDate.getDate() - startDate.getDay());
      for (let i = 0; i < 7; i++) {
        const day = new Date(startDate);
        day.setDate(day.getDate() + i);
        days.push(day);
      }
    } else {
      // month view logic remains same
      startDate.setDate(1);
      startDate.setMonth(startDate.getMonth(), 1);
      const firstDay = startDate.getDay();
      const daysInMonth = new Date(
        startDate.getFullYear(),
        startDate.getMonth() + 1,
        0
      ).getDate();

      for (let i = firstDay - 1; i >= 0; i--) {
        const day = new Date(startDate);
        day.setDate(-i);
        days.push(day);
      }

      for (let i = 1; i <= daysInMonth; i++) {
        const day = new Date(startDate);
        day.setDate(i);
        days.push(day);
      }

      const totalCells = Math.ceil(days.length / 7) * 7;
      for (let i = 1; i <= totalCells - days.length; i++) {
        const day = new Date(startDate);
        day.setMonth(day.getMonth() + 1);
        day.setDate(i);
        days.push(day);
      }
    }

    return days;
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const { source, destination } = result;

    if (source.droppableId === destination.droppableId) {
      const dayEvents = events.filter(
        (event) => event.date === source.droppableId
      );
      const [reorderedItem] = dayEvents.splice(source.index, 1);
      dayEvents.splice(destination.index, 0, reorderedItem);

      setEvents([
        ...events.filter((event) => event.date !== source.droppableId),
        ...dayEvents,
      ]);
    } else {
      const dayEvents = events.filter(
        (event) => event.date === source.droppableId
      );
      const [movedItem] = dayEvents.splice(source.index, 1);
      movedItem.date = destination.droppableId;

      setEvents([
        ...events.filter(
          (event) =>
            event.date !== source.droppableId &&
            event.date !== destination.droppableId
        ),
        ...dayEvents,
        ...events.filter((event) => event.date === destination.droppableId),
        movedItem,
      ]);
    }
  };

  const addEvent = () => {
    if (!newEvent.title || !newEvent.date) return;

    setEvents([
      ...events,
      {
        ...newEvent,
        id: Date.now().toString(),
      },
    ]);
    setShowModal(false);
    setNewEvent({
      title: "",
      date: "",
      time: "",
      category: "work",
      description: "",
    });
  };

  const deleteEvent = (id) => {
    setEvents(events.filter((event) => event.id !== id));
  };

  const filteredEvents = events.filter(
    (event) =>
      event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getCategoryColor = (category) => {
    const colors = {
      work: "bg-indigo-600",
      personal: "bg-emerald-600",
      meeting: "bg-violet-600",
      urgent: "bg-rose-600",
      other: "bg-amber-600",
    };
    return colors[category] || "bg-slate-600";
  };

  const navigateDate = (direction) => {
    const newDate = new Date(currentDate);
    if (view === "day") {
      newDate.setDate(newDate.getDate() + direction);
    } else if (view === "week") {
      newDate.setDate(newDate.getDate() + direction * 7);
    } else {
      newDate.setMonth(newDate.getMonth() + direction);
    }
    setCurrentDate(newDate);
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode 
          ? "dark bg-slate-900 text-slate-100" 
          : "bg-slate-50 text-slate-900"
      }`}
    >
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8">
          <div className="flex items-center space-x-4 mb-4 md:mb-0">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Calendar Timeline
            </h1>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              {darkMode ? "🌞" : "🌙"}
            </button>
          </div>

          <div className="flex items-center space-x-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-2.5 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  ✕
                </button>
              )}
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-lg hover:from-indigo-700 hover:to-violet-700 transition-all shadow-lg hover:shadow-indigo-500/25"
            >
              + Add Event
            </button>
          </div>
        </div>

        <div className="flex justify-between items-center mb-6">
          <div className="flex space-x-2">
            {["day", "week", "month"].map((viewType) => (
              <button
                key={viewType}
                onClick={() => setView(viewType)}
                className={`px-4 py-2 rounded-lg transition-all ${
                  view === viewType
                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg"
                    : "bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600"
                }`}
              >
                {viewType.charAt(0).toUpperCase() + viewType.slice(1)}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigateDate(-1)}
              className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              ◀
            </button>
            <h2 className="text-xl font-semibold">
              {view === "day"
                ? currentDate.toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : view === "week"
                ? `Week of ${new Date(
                    currentDate.setDate(
                      currentDate.getDate() - currentDate.getDay()
                    )
                  ).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}`
                : currentDate.toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                  })}
            </h2>
            <button
              onClick={() => navigateDate(1)}
              className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              ▶
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-4 py-2 bg-slate-200 dark:bg-slate-700 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
            >
              Today
            </button>
          </div>
        </div>

        <DragDropContext onDragEnd={handleDragEnd}>
          <div
            className={`grid ${
              view === "month" ? "grid-cols-7" : "grid-cols-1"
            } gap-2 mb-6`}
          >
            {view === "month" &&
              ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div
                  key={day}
                  className="text-center font-medium py-2 border-b border-slate-200 dark:border-slate-700"
                >
                  {day}
                </div>
              ))}

            {getDays().map((day) => {
              const dateString = day.toISOString().split("T")[0];
              const dayEvents = filteredEvents.filter(
                (event) => event.date === dateString
              );
              const isCurrentMonth = day.getMonth() === currentDate.getMonth();

              return (
                <Droppable key={dateString} droppableId={dateString}>
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`p-2 rounded-lg min-h-24 ${
                        isCurrentMonth
                          ? "bg-white dark:bg-slate-800"
                          : "bg-slate-100 dark:bg-slate-900/50"
                      } border border-slate-200 dark:border-slate-700 transition-colors hover:shadow-lg`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span
                          className={`font-medium ${
                            day.getDate() === new Date().getDate() &&
                            day.getMonth() === new Date().getMonth() &&
                            day.getFullYear() === new Date().getFullYear()
                              ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-full w-7 h-7 flex items-center justify-center"
                              : ""
                          }`}
                        >
                          {day.getDate()}
                        </span>
                        {isCurrentMonth && (
                          <button
                            onClick={() => {
                              setNewEvent((prev) => ({
                                ...prev,
                                date: dateString,
                              }));
                              setShowModal(true);
                            }}
                            className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                          >
                            +
                          </button>
                        )}
                      </div>

                      <div className="space-y-1">
                        {dayEvents.map((event, eventIndex) => (
                          <Draggable
                            key={event.id}
                            draggableId={event.id}
                            index={eventIndex}
                          >
                            {(provided) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`p-2 text-xs rounded-lg ${getCategoryColor(
                                  event.category
                                )} text-white cursor-move flex justify-between items-center shadow-sm hover:shadow-md transition-shadow`}
                              >
                                <div>
                                  {event.time && (
                                    <span className="font-medium mr-1">
                                      {event.time}
                                    </span>
                                  )}
                                  {event.title}
                                </div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteEvent(event.id);
                                  }}
                                  className="ml-2 hover:bg-white/20 rounded-full w-4 h-4 flex items-center justify-center transition-colors"
                                >
                                  ×
                                </button>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    </div>
                  )}
                </Droppable>
              );
            })}
          </div>
        </DragDropContext>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Add New Event
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  type="text"
                  value={newEvent.title}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, title: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 transition-colors"
                  placeholder="Event title"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Date</label>
                  <input
                    type="date"
                    value={newEvent.date}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, date: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Time</label>
                  <input
                    type="time"
                    value={newEvent.time}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, time: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <select
                  value={newEvent.category}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, category: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 transition-colors"
                >
                  <option value="work">Work</option>
                  <option value="personal">Personal</option>
                  <option value="meeting">Meeting</option>
                  <option value="urgent">Urgent</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Description
                </label>
                <textarea
                  value={newEvent.description}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 transition-colors"
                  rows="3"
                  placeholder="Optional description"
                ></textarea>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={addEvent}
                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-lg hover:from-indigo-700 hover:to-violet-700 transition-all shadow-lg hover:shadow-indigo-500/25"
              >
                Add Event
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarTimeline;
