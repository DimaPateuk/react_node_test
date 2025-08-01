import React, { useEffect, useState, useRef } from "react";
import { DndContext, closestCorners } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Bar } from "react-chartjs-2";
import "chart.js/auto";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import UserSidebar from "./UserSidebar";
import Column from "./Column";
import SortableItem from "./SortableItem";
import notificationSound from "./notification.mp3";
import { MultiTasksTypes } from "./MultiTasksTypes";

const defaultTasks = {
  "To Do": [],
  "In Progress": [],
  Completed: [],
};
const defaultTaskTypes = Object.keys(defaultTasks);

const UserDashboard = () => {
  const [tasks, setTasks] = useState(defaultTasks);
  const [selectedTaskTypes, setSelectedTaskTypes] = useState(defaultTaskTypes);
  const [filterTitle, setFilterTitle] = useState("");

  const [notes, setNotes] = useState(localStorage.getItem("notes") || "");
  const audioRef = useRef(new Audio(notificationSound));

  // 🔹 Ensure page starts from top when component loads
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const storedTasks = JSON.parse(localStorage.getItem("tasks")) || [];
    const categorizedTasks = {
      "To Do": storedTasks.filter((task) => task.progress <= 40),
      "In Progress": storedTasks.filter(
        (task) => task.progress > 40 && task.progress <= 80
      ),
      Completed: storedTasks.filter((task) => task.progress > 80),
    };
    setTasks(categorizedTasks);
    checkDeadlines(storedTasks);
  }, []);

  useEffect(() => {
    localStorage.setItem("notes", notes);
  }, [notes]);

  const checkDeadlines = (tasks) => {
    const today = new Date().toISOString().split("T")[0];
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];

    tasks.forEach((task) => {
      if (task.deadline === today) {
        showNotification(
          `🚨 Task Due Today: "${task.title}"`,
          "bg-red-500 text-white"
        );
      } else if (task.deadline === tomorrowStr) {
        showNotification(
          `⏳ Task Due Tomorrow: "${task.title}"`,
          "bg-yellow-500 text-black"
        );
      }
    });
  };

  const showNotification = (message, bgClass) => {
    toast(
      <div
        className={`p-2 rounded-lg shadow-md font-semibold text-lg ${bgClass}`}
      >
        {message}
      </div>,
      { position: "top-right", autoClose: 5000, hideProgressBar: false }
    );
    audioRef.current.play();
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    console.log("Drag Ended:", event);
    if (!over || active.id === over.id) return;

    const sourceColumn = Object.keys(tasks).find((column) =>
      tasks[column].some((task) => task.id === active.id)
    );
    const targetColumn =
      Object.keys(tasks).find((column) =>
        tasks[column].some((task) => task.id === over.id)
      ) || over.id;

    if (!sourceColumn || !targetColumn || sourceColumn === targetColumn) return;

    setTasks((prevTasks) => {
      const updatedTasks = { ...prevTasks };
      const movedTask = updatedTasks[sourceColumn].find(
        (task) => task.id === active.id
      );
      updatedTasks[sourceColumn] = updatedTasks[sourceColumn].filter(
        (task) => task.id !== active.id
      );
      updatedTasks[targetColumn] = [
        ...(updatedTasks[targetColumn] || []),
        movedTask,
      ];

      return updatedTasks;
    });

    localStorage.setItem(
      "tasks",
      JSON.stringify([
        ...tasks["To Do"],
        ...tasks["In Progress"],
        ...tasks["Completed"],
      ])
    );
  };

  // Task Analytics Chart Data (Bar Graph)
  const chartData = {
    labels: ["To Do", "In Progress", "Completed"],
    datasets: [
      {
        label: "Number of Tasks",
        data: [
          tasks["To Do"].length,
          tasks["In Progress"].length,
          tasks.Completed.length,
        ],
        backgroundColor: ["#FF6384", "#FFCE56", "#36A2EB"],
      },
    ],
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-blue-100 to-gray-100">
      <UserSidebar />

      <div className="flex-1 p-6">
        <h2 className="text-4xl font-bold text-gray-900 mb-6 text-center bg-gradient-to-r from-blue-600 to-purple-600 text-transparent bg-clip-text">
          🚀 User Dashboard
        </h2>
        <ToastContainer position="top-right" autoClose={5000} hideProgressBar />

        <div className="w-full p-6 bg-white rounded-2xl shadow-lg border border-gray-100 mt-8 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Select Task Types
          </h2>
          <MultiTasksTypes
            availableOptions={defaultTaskTypes}
            option={selectedTaskTypes}
            onChange={setSelectedTaskTypes}
          />
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter Tasks by Title
            </label>
            <input
              type="text"
              placeholder="Enter task title..."
              value={filterTitle}
              onChange={(e) => setFilterTitle(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Kanban Board */}
        <div className="glassmorphism p-4 rounded-xl shadow-lg bg-gradient-to-br from-white/30 to-white/10 backdrop-blur-lg border border-white/20">
          <DndContext
            collisionDetection={closestCorners}
            onDragEnd={handleDragEnd}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {defaultTaskTypes
                .filter((columnKey) => {
                  return selectedTaskTypes.includes(columnKey);
                })
                .map((columnKey) => {
                  const filteredTasks = tasks[columnKey].filter((task) => {
                    if (!filterTitle) return true;

                    return task.title
                      .toLowerCase()
                      .includes(filterTitle.toLowerCase());
                  });
                  return (
                    <Column
                      key={columnKey}
                      title={columnKey}
                      id={columnKey}
                      className="w-[280px]"
                    >
                      <SortableContext
                        items={filteredTasks.map((task) => task.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        {filteredTasks.map((task) => (
                          <SortableItem
                            key={task.id}
                            id={task.id}
                            task={task}
                          />
                        ))}
                      </SortableContext>
                    </Column>
                  );
                })}

              {selectedTaskTypes.length === 0 && (
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800 text-sm font-medium">
                  No task types selected. Please choose at least one to
                  continue.
                </div>
              )}
            </div>
          </DndContext>
        </div>

        {/* Task Analytics & Notes Section */}
        <div className="mt-10 flex flex-col lg:flex-row items-start gap-6">
          {/* Task Analytics Chart */}
          <div className="p-6 w-full lg:w-1/2 bg-white shadow-lg rounded-xl border border-gray-300">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-4 text-center tracking-wide uppercase">
              📊 Task Analytics
            </h2>
            <Bar data={chartData} />
          </div>

          {/* Notes */}
          <div className="p-6 w-full lg:w-[590px] bg-green-900 text-white rounded-xl border-[12px] border-[#8B4501] shadow-lg flex flex-col">
            <h2 className="text-2xl font-bold text-yellow-400 mb-2 text-center">
              📌 Notes
            </h2>

            {/* Notes Input Field - Enlarged to match Task Analytics */}
            <textarea
              className="flex-1 bg-transparent border-none outline-none text-white text-lg p-7"
              placeholder="Write your notes here..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              autoFocus
              style={{
                fontFamily: "Chalkduster, Comic Sans MS, cursive",
                height: "320px",
                minHeight: "280px",
                textAlign: "left",
                resize: "none",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
