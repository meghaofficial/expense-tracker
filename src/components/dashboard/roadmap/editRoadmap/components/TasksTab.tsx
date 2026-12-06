import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { inputClasses } from "./../../roadmap.constants";
import type {
  NodeTabProps,
  RoadmapResponseI,
  RoadmapTask,
} from "./../../roadmap.types";
import SaveButton from "./SaveButton";
import { axiosPrivate } from "../../../../../api/axios";
import { useParams } from "react-router-dom";
import CircleLoader from "../../../../loaders/CircleLoader";

const TasksTab = ({
  node,
  onChange,
  onSave,
  setRoadmapData,
}: NodeTabProps & {
  setRoadmapData: Dispatch<SetStateAction<RoadmapResponseI | null>>;
}) => {
  const [newTask, setNewTask] = useState("");
  const [loading, setLoading] = useState(false);
  const { id } = useParams();

  // const tasks = node.task;
  const [tasks, setTasks] = useState<RoadmapTask[]>([]);
  const completedTasks = tasks.filter((task) => task.completed).length;
  const progress = tasks.length ? (completedTasks / tasks.length) * 100 : 0;
  const [togglingID, setTogglingID] = useState<string | null>(null);

  // const handleToggle = (taskID: string) => {
  //   onChange({
  //     task: tasks.map((task) =>
  //       task._id === taskID ? { ...task, completed: !task.completed } : task,
  //     ),
  //   });
  // };

  // const handleAdd = () => {
  //   const name = newTask.trim();
  //   if (!name) return;

  //   // Temporary client-side _id; swap it for the server-generated one after saving.
  //   onChange({
  //     task: [
  //       ...tasks,
  //       { _id: crypto.randomUUID(), task_name: name, completed: false },
  //     ],
  //   });
  //   setNewTask("");
  // };

  // const handleDelete = (taskID: string) => {
  //   onChange({ task: tasks.filter((task) => task._id !== taskID) });
  // };

  const handleAddTask = async () => {
    setLoading(true);
    try {
      const response = await axiosPrivate.post(
        `/api/roadmap/${id}/node/${node._id}/task`,
        {
          task_name: newTask.trim(),
        },
      );

      if (response.data.success) {
        setNewTask("");
        setTasks(response.data.data.node.task);

        const updatedTasksList = response.data.data.node.task;

        setRoadmapData((prev) => {
          if (!prev) return null;

          return {
            ...prev,
            nodes: prev.nodes.map((n) =>
              n._id === node._id ? { ...n, task: updatedTasksList } : n,
            ),
          };
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async (taskID: string, task_name: string) => {
    const shouldDelete = confirm(
      `Are you sure you want to delete this task called "${task_name}"`,
    );
    if (!shouldDelete) return;
    setLoading(true);
    try {
      const response = await axiosPrivate.delete(
        `/api/roadmap/${id}/node/${node._id}/task/${taskID}`,
      );

      if (response.data.success) {
        setTasks(response.data.data.task);
        const updatedTasksList = response.data.data.task;

        setRoadmapData((prev) => {
          if (!prev) return null;

          return {
            ...prev,
            nodes: prev.nodes.map((n) =>
              n._id === node._id ? { ...n, task: updatedTasksList } : n,
            ),
          };
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (taskID: string, completed: boolean) => {
    setTogglingID(taskID);
    try {
      const response = await axiosPrivate.patch(
        `/api/roadmap/${id}/node/${node._id}/task/${taskID}`,
        { completed: !completed },
      );

      if (response.data.success) {
        const serverTasks = response.data.data.task;
        setTasks(serverTasks);
        onChange({ task: serverTasks }); // keep parent in sync
      }
    } catch (error) {
      console.error(error);
    } finally {
      setTogglingID(null);
    }
  };

  useEffect(() => {
    if (node) {
      setTasks(node.task);
    }
  }, [node]);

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
            if (e.key === "Enter") handleAddTask();
          }}
          placeholder="Add a new task..."
          className={inputClasses}
        />

        <button
          type="button"
          onClick={handleAddTask}
          disabled={!newTask.trim()}
          className="shrink-0 flex items-center gap-1.5 px-3 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-xs font-medium transition"
        >
          <Plus size={15} />
          {loading ? <CircleLoader /> : "Add"}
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
              onClick={() => handleToggle(task._id, task.completed)}
              className={`w-4 h-4 shrink-0 rounded border flex items-center justify-center ${
                task.completed
                  ? "bg-violet-500 border-violet-500"
                  : "border-gray-500 hover:border-violet-400"
              }`}
            >
              {togglingID === task._id ? (
                <CircleLoader />
              ) : (
                <>{task.completed && <Check size={11} />}</>
              )}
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
              onClick={() => handleDeleteTask(task._id, task.task_name)}
              className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
            >
              {loading ? <CircleLoader /> : <Trash2 size={14} />}
            </button>
          </div>
        ))}
      </div>

      {/* <SaveButton onClick={onSave} /> */}
    </div>
  );
};

export default TasksTab;
