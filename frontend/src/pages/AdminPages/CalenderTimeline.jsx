import { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  X,
  Calendar as CalendarIcon,
  Clock,
  Tag,
  AlignLeft,
  MoreHorizontal
} from "lucide-react";
import AdminPageLayout from "../../components/AdminComponents/AdminPageLayout";

const CalendarTimeline = () => {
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
      work: "bg-indigo-600 border-indigo-700",
      personal: "bg-emerald-600 border-emerald-700",
      meeting: "bg-violet-600 border-violet-700",
      urgent: "bg-rose-600 border-rose-700",
      other: "bg-amber-600 border-amber-700",
    };
    return colors[category] || "bg-slate-600 border-slate-700";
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
    <AdminPageLayout
      title="Calendar Timeline"
      subtitle="Manage your schedule and events"
      actions={
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors shadow-sm text-sm font-medium"
        >
          <Plus size={18} />
          <span>Add Event</span>
        </button>
      }
    >
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-gray-200 dark:border-zinc-800 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <div className="flex items-center space-x-4">
             <div className="flex bg-gray-100 dark:bg-zinc-800 rounded-lg p-1">
               {["day", "week", "month"].map((viewType) => (
                 <button
                   key={viewType}
                   onClick={() => setView(viewType)}
                   className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                     view === viewType
                       ? "bg-white dark:bg-zinc-700 shadow-sm text-gray-900 dark:text-white"
                       : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                   }`}
                 >
                   {viewType.charAt(0).toUpperCase() + viewType.slice(1)}
                 </button>
               ))}
             </div>
             
             <div className="flex items-center space-x-2">
               <button
                 onClick={() => navigateDate(-1)}
                 className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-500 dark:text-gray-400 transition-colors"
               >
                 <ChevronLeft size={20} />
               </button>
               <h2 className="text-lg font-semibold text-gray-900 dark:text-white min-w-[200px] text-center">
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
                       year: "numeric"
                     })}`
                   : currentDate.toLocaleDateString("en-US", {
                       year: "numeric",
                       month: "long",
                     })}
               </h2>
               <button
                 onClick={() => navigateDate(1)}
                 className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-500 dark:text-gray-400 transition-colors"
               >
                 <ChevronRight size={20} />
               </button>
             </div>
             
             <button
               onClick={() => setCurrentDate(new Date())}
               className="px-3 py-1.5 text-sm border border-gray-200 dark:border-zinc-700 rounded-lg hover:bg-gray-50 dark:hover:bg-zinc-800 text-gray-600 dark:text-gray-300 transition-colors"
             >
               Today
             </button>
          </div>

          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-zinc-700 rounded-lg bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        <DragDropContext onDragEnd={handleDragEnd}>
          <div
            className={`grid ${
              view === "month" ? "grid-cols-7" : "grid-cols-1"
            } gap-2`}
          >
            {view === "month" &&
              ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div
                  key={day}
                  className="text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider py-2"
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
              const isToday = day.getDate() === new Date().getDate() &&
                              day.getMonth() === new Date().getMonth() &&
                              day.getFullYear() === new Date().getFullYear();

              return (
                <Droppable key={dateString} droppableId={dateString}>
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`p-2 rounded-xl min-h-[120px] ${
                        isCurrentMonth
                          ? "bg-gray-50 dark:bg-zinc-800/50"
                          : "bg-gray-100/50 dark:bg-zinc-900/30 opacity-60"
                      } border border-gray-100 dark:border-zinc-800 transition-colors hover:border-indigo-200 dark:hover:border-indigo-900`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span
                          className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${
                            isToday
                              ? "bg-indigo-600 text-white shadow-sm"
                              : "text-gray-700 dark:text-gray-300"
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
                            className="text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors p-1 rounded-full hover:bg-indigo-50 dark:hover:bg-indigo-500/10"
                          >
                            <Plus size={16} />
                          </button>
                        )}
                      </div>

                      <div className="space-y-1.5">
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
                                )} text-white cursor-move flex justify-between items-start shadow-sm hover:shadow-md transition-shadow border border-white/10`}
                              >
                                <div className="flex-1 min-w-0">
                                  {event.time && (
                                    <div className="font-medium opacity-90 mb-0.5 flex items-center gap-1">
                                      <Clock size={10} />
                                      {event.time}
                                    </div>
                                  )}
                                  <div className="font-medium truncate">{event.title}</div>
                                </div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteEvent(event.id);
                                  }}
                                  className="ml-1 text-white/60 hover:text-white p-0.5 rounded hover:bg-white/20 transition-colors"
                                >
                                  <X size={12} />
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
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-xl w-full max-w-md shadow-xl border border-gray-200 dark:border-zinc-800 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-zinc-800 flex justify-between items-center bg-gray-50 dark:bg-zinc-800/50">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Add New Event
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
                <input
                  type="text"
                  value={newEvent.title}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, title: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  placeholder="Event title"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
                  <div className="relative">
                    <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="date"
                      value={newEvent.date}
                      onChange={(e) =>
                        setNewEvent({ ...newEvent, date: e.target.value })
                      }
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Time</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="time"
                      value={newEvent.time}
                      onChange={(e) =>
                        setNewEvent({ ...newEvent, time: e.target.value })
                      }
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                <div className="relative">
                  <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                  <select
                    value={newEvent.category}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, category: e.target.value })
                    }
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 appearance-none"
                  >
                    <option value="work">Work</option>
                    <option value="personal">Personal</option>
                    <option value="meeting">Meeting</option>
                    <option value="urgent">Urgent</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <div className="relative">
                  <AlignLeft className="absolute left-3 top-3 text-gray-400" size={16} />
                  <textarea
                    value={newEvent.description}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, description: e.target.value })
                    }
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
                    rows="3"
                    placeholder="Optional description"
                  ></textarea>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 dark:bg-zinc-800/50 border-t border-gray-200 dark:border-zinc-800 flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-700 rounded-lg transition-colors text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={addEvent}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors shadow-sm text-sm font-medium"
              >
                Add Event
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminPageLayout>
  );
};

export default CalendarTimeline;
