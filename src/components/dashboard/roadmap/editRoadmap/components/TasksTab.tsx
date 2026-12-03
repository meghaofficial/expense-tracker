import { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { inputClasses } from "./../../roadmap.constants";
import type { NodeTabProps } from "./../../roadmap.types";
import SaveButton from "./SaveButton";

const TasksTab = ({ node, onChange, onSave }: NodeTabProps) => {
  const [newTask, setNewTask] = useState("");

  const tasks = node.task;
  const completedTasks = tasks.filter((task) => task.completed).length;
  const progress = tasks.length ? (completedTasks / tasks.length) * 100 : 0;

  const handleToggle = (taskID: string) => {
    onChange({
      task: tasks.map((task) =>
        task._id === taskID ? { ...task, completed: !task.completed } : task,
      ),
    });
  };

  const handleAdd = () => {
    const name = newTask.trim();
    if (!name) return;

    // Temporary client-side _id; swap it for the server-generated one after saving.
    onChange({
      task: [
        ...tasks,
        { _id: crypto.randomUUID(), task_name: name, completed: false },
      ],
    });
    setNewTask("");
  };

  const handleDelete = (taskID: string) => {
    onChange({ task: tasks.filter((task) => task._id !== taskID) });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">Milestone Tasks</h3>
          <p className="text-[11px] text-gray-400 mt-1">
            {completedTasks} of {tasks.length} completed
          </p>
        </div>

        <span className="text-xs text-violet-300">{tasks.length} Tasks</span>
      </div>

      {/* Add (above the list) */}
      <div className="flex gap-2">
        <input
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleAdd();
          }}
          placeholder="Add a new task..."
          className={inputClasses}
        />

        <button
          type="button"
          onClick={handleAdd}
          disabled={!newTask.trim()}
          className="shrink-0 flex items-center gap-1.5 px-3 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-xs font-medium transition"
        >
          <Plus size={15} />
          Add
        </button>
      </div>

      {/* Progress */}
      <div className="w-full h-1.5 rounded-full bg-[#30313d] overflow-hidden">
        <div
          className="h-full bg-violet-500 rounded-full transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* List */}
      <div className="space-y-2">
        {tasks.map((task) => (
          <div
            key={task._id}
            className="flex items-center gap-3 p-2.5 rounded-lg bg-[#191a24] border border-white/10 group"
          >
            <button
              type="button"
              onClick={() => handleToggle(task._id)}
              className={`w-4 h-4 shrink-0 rounded border flex items-center justify-center ${
                task.completed
                  ? "bg-violet-500 border-violet-500"
                  : "border-gray-500 hover:border-violet-400"
              }`}
            >
              {task.completed && <Check size={11} />}
            </button>

            <span
              className={`flex-1 text-xs ${
                task.completed ? "text-gray-500 line-through" : "text-gray-200"
              }`}
            >
              {task.task_name}
            </span>

            <button
              type="button"
              onClick={() => handleDelete(task._id)}
              className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      <SaveButton onClick={onSave} />
    </div>
  );
};

export default TasksTab;
