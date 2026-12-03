// import { useEffect, useState } from "react";
// import { Check, FileText, ExternalLink, Trash2, Plus } from "lucide-react";
// import type { RoadmapNodeI } from "../roadmap.types";
// import { axiosPrivate } from "../../../../api/axios";
// import { useParams } from "react-router-dom";

// const accentColors = [
//   { name: "Blue", value: "#3B9EFF" },
//   { name: "Violet", value: "#A78BFA" },
//   { name: "Green", value: "#34D399" },
//   { name: "Orange", value: "#FB923C" },
//   { name: "Pink", value: "#F472B6" },
//   { name: "Cyan", value: "#22D3EE" },
// ];

// const EditNodeForm = ({ activeNodeID }: { activeNodeID?: string }) => {
//   const { id } = useParams();
//   const [activeTab, setActiveTab] = useState("Details");
//   const [nodeData, setNodeData] = useState<RoadmapNodeI | null>(null);
//   const [newTask, setNewTask] = useState("");
//   const [newResource, setNewResource] = useState({
//     name: "",
//     url: "",
//   });

//   const getNodeDetails = async () => {
//     try {
//       const response = await axiosPrivate.get("/api/roadmap/node", {
//         params: {
//           id,
//           node_id: activeNodeID,
//         },
//       });
//     } catch (error) {
//       console.error(error);
//     }
//   };

//   useEffect(() => {
//     if (!id || !activeNodeID) return;
//     getNodeDetails();
//   }, [id, activeNodeID]);

//   const completedTasks = nodeData?.task?.filter(
//     (task) => task.completed,
//   ).length;
//   const tabs = ["Details", "Tasks", "Resources", "Settings"];

//   const selectedColor =
//     accentColors.find((color) => color.name === nodeData?.accent_color)
//       ?.value || "#3B9EFF";

//   const handleTaskToggle = (taskID: string) => {
//     setNodeData((prev) => {
//       if (!prev) return null;

//       return {
//         ...prev,
//         task: prev.task.map((task) =>
//           task._id === taskID ? { ...task, completed: !task.completed } : task,
//         ),
//       };
//     });
//   };

//   const handleAddTask = () => {
//     if (!newTask.trim()) return;

//     setNodeData((prev) => {
//       if (!prev) return null;

//       return {
//         ...prev,
//         task: [
//           ...prev.task,
//           {
//             _id: crypto.randomUUID(),
//             task_name: newTask.trim(),
//             completed: false,
//           },
//         ],
//       };
//     });

//     setNewTask("");
//   };

//   const handleDeleteTask = (taskID: string) => {
//     setNodeData((prev) => {
//       if (!prev) return null;

//       return {
//         ...prev,
//         task: prev.task.filter((task) => task._id !== taskID),
//       };
//     });
//   };

//   const generateResourceName = (url: string) => {
//     try {
//       const parsedUrl = new URL(url);

//       // Get the last meaningful URL segment
//       const path = parsedUrl.pathname.split("/").filter(Boolean).pop();

//       let name = path
//         ? decodeURIComponent(path)
//         : parsedUrl.hostname.replace(/^www\./, "").split(".")[0];

//       // Remove file extensions
//       name = name.replace(/\.[^/.]+$/, "");

//       // Convert slug into readable text
//       return name
//         .replace(/[-_]/g, " ")
//         .replace(/\b\w/g, (char) => char.toUpperCase());
//     } catch {
//       return "";
//     }
//   };

//   const handleResourceUrlChange = (url: string) => {
//     setNewResource((prev) => ({
//       url,
//       name: url.trim() ? generateResourceName(url.trim()) : "",
//     }));
//   };

//   const handleAddResource = () => {
//     if (!newResource.name.trim() || !newResource.url.trim()) return;

//     try {
//       const parsedUrl = new URL(newResource.url.trim());

//       if (!["http:", "https:"].includes(parsedUrl.protocol)) return;

//       updateField("resources", [
//         ...(nodeData?.resources ?? []),
//         {
//           _id: crypto.randomUUID(),
//           link_title: newResource.name.trim(),
//           url: parsedUrl.href,
//         },
//       ]);

//       setNewResource({ name: "", url: "" });
//     } catch {
//       return;
//     }
//   };

//   const updateField = <K extends keyof RoadmapNodeI>(
//     key: K,
//     value: RoadmapNodeI[K],
//   ) => {
//     setNodeData((prev) => {
//       if (!prev) return null;

//       return {
//         ...prev,
//         [key]: value,
//       };
//     });
//   };

//   const inputClasses = `
//     w-full bg-[#191a24] border border-[#414251]
//     rounded-lg px-3 py-2 text-xs text-white
//     outline-none transition-all
//     focus:border-violet-400
//     placeholder:text-gray-500
//   `;

//   const labelClasses = "block text-xs font-medium text-gray-200 mb-2";

//   return (
//     <div className="w-full h-full flex flex-col bg-[#101117] text-white border-l border-white/10 overflow-hidden">
//       <div className="h-[calc(100vh-58px)] overflow-y-auto">
//         {/* Header */}
//         {activeNodeID && (
//           <div className="shrink-0 px-5 pt-5">
//             <div className="flex items-center gap-2 mb-3">
//               <span
//                 className="w-3 h-3 rounded-[3px]"
//                 style={{ backgroundColor: selectedColor }}
//               />
//               <span
//                 className="text-[11px] font-semibold uppercase tracking-wide"
//                 style={{ color: selectedColor }}
//               >
//                 Milestone
//               </span>
//             </div>

//             <h2 className="text-xl font-semibold text-white">
//               {nodeData?.title}
//             </h2>
//           </div>
//         )}

//         {/* Tabs */}
//         <div className="shrink-0 px-4 mt-4">
//           <div className="grid grid-cols-4 p-1 bg-[#191a24] border border-white/10 rounded-xl gap-1">
//             {tabs.map((tab) => {
//               return (
//                 <button
//                   key={tab}
//                   type="button"
//                   onClick={() => setActiveTab(tab)}
//                   className={`
//                   flex items-center justify-center gap-1.5
//                   p-1 rounded-lg text-[11px]
//                   transition-all duration-200
//                   ${
//                     activeTab === tab
//                       ? "bg-[#29213f] text-white border border-violet-400 shadow-[0_0_10px_rgba(139,92,246,0.15)]"
//                       : "text-gray-400 hover:text-white"
//                   }
//                 `}
//                 >
//                   <span>{tab}</span>

//                   {tab === "Tasks" && (
//                     <span className="text-[10px]">
//                       ({nodeData?.task?.length})
//                     </span>
//                   )}
//                 </button>
//               );
//             })}
//           </div>
//         </div>

//         {/* Tab Content */}
//         <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 custom-scrollbar">
//           {/* DETAILS TAB */}
//           {activeTab === "Details" && <></>}

//           {/* TASKS TAB */}
//           {activeTab === "Tasks" && (
//             <div className="space-y-4">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <h3 className="text-sm font-semibold">Milestone Tasks</h3>
//                   <p className="text-[11px] text-gray-400 mt-1">
//                     {completedTasks} of {nodeData?.task.length} completed
//                   </p>
//                 </div>

//                 <span className="text-xs text-violet-300">
//                   {nodeData?.task.length} Tasks
//                 </span>
//               </div>

//               {/* Task Progress */}
//               <div className="w-full h-1.5 rounded-full bg-[#30313d] overflow-hidden">
//                 <div
//                   className="h-full bg-violet-500 rounded-full transition-all"
//                   style={{
//                     width: `${
//                       nodeData?.task.length
//                         ? (completedTasks || 0 / nodeData?.task.length) * 100
//                         : 0
//                     }%`,
//                   }}
//                 />
//               </div>

//               {/* Task List */}
//               <div className="space-y-2">
//                 {nodeData?.task.map((task) => (
//                   <div
//                     key={task?._id}
//                     className="flex items-center gap-3 p-2.5 rounded-lg bg-[#191a24] border border-white/10 group"
//                   >
//                     <button
//                       type="button"
//                       onClick={() => handleTaskToggle(task?._id)}
//                       className={`w-4 h-4 shrink-0 rounded border flex items-center justify-center ${
//                         task.completed
//                           ? "bg-violet-500 border-violet-500"
//                           : "border-gray-500 hover:border-violet-400"
//                       }`}
//                     >
//                       {task.completed && <Check size={11} />}
//                     </button>

//                     <span
//                       className={`flex-1 text-xs ${
//                         task.completed
//                           ? "text-gray-500 line-through"
//                           : "text-gray-200"
//                       }`}
//                     >
//                       {task?.task_name}
//                     </span>

//                     <button
//                       type="button"
//                       onClick={() => handleDeleteTask(task?._id)}
//                       className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
//                     >
//                       <Trash2 size={14} />
//                     </button>
//                   </div>
//                 ))}
//               </div>

//               {/* Add Task */}
//               <div className="flex gap-2">
//                 <input
//                   value={newTask}
//                   onChange={(e) => setNewTask(e.target.value)}
//                   onKeyDown={(e) => {
//                     if (e.key === "Enter") handleAddTask();
//                   }}
//                   placeholder="Add a new task..."
//                   className={inputClasses}
//                 />

//                 <button
//                   type="button"
//                   onClick={handleAddTask}
//                   className="shrink-0 px-3 rounded-lg bg-violet-600 hover:bg-violet-500 transition"
//                 >
//                   <Plus size={17} />
//                 </button>
//               </div>
//             </div>
//           )}

//           {/* RESOURCES TAB */}
//           {activeTab === "Resources" && (
//             <div className="space-y-3">
//               <div>
//                 <h3 className="text-sm font-semibold">Learning Resources</h3>
//                 <p className="text-[11px] text-gray-400 mt-1">
//                   Useful links and references for this milestone.
//                 </p>
//               </div>

//               {/* Resource List */}
//               {nodeData?.resources.map((resource) => (
//                 <div
//                   key={resource?._id}
//                   className="flex items-center gap-3 p-2.5 rounded-lg bg-[#191a24] border border-white/10 group"
//                 >
//                   <FileText size={17} className="text-violet-400 shrink-0" />

//                   <div className="flex-1 min-w-0">
//                     <p className="text-xs text-gray-200 truncate">
//                       {resource?.link_title}
//                     </p>
//                     <p className="text-[10px] text-gray-500 truncate mt-1">
//                       {resource?.url}
//                     </p>
//                   </div>

//                   <a
//                     href={resource?.url}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     title="Open resource"
//                     className="text-gray-500 hover:text-violet-400 transition"
//                   >
//                     <ExternalLink size={15} />
//                   </a>

//                   <button
//                     type="button"
//                     onClick={() =>
//                       updateField(
//                         "resources",
//                         nodeData.resources.filter(
//                           (item) => item?._id !== resource?._id,
//                         ),
//                       )
//                     }
//                     className="text-gray-500 hover:text-red-400 transition"
//                   >
//                     <Trash2 size={14} />
//                   </button>
//                 </div>
//               ))}

//               {/* Add Resource */}
//               <div className="p-3 rounded-lg bg-[#191a24] border border-white/10 space-y-3">
//                 <p className="text-xs font-medium text-gray-300">
//                   Add New Resource
//                 </p>

//                 {/* URL Input */}
//                 <div>
//                   <label className="text-[11px] text-gray-400 mb-1.5 block">
//                     Paste Resource URL
//                   </label>

//                   <input
//                     type="url"
//                     value={newResource.url}
//                     onChange={(e) => handleResourceUrlChange(e.target.value)}
//                     placeholder="https://example.com/learn"
//                     className={inputClasses}
//                   />
//                 </div>

//                 {/* Auto-generated Name */}
//                 <div>
//                   <label className="text-[11px] text-gray-400 mb-1.5 block">
//                     Resource Name
//                   </label>

//                   <input
//                     type="text"
//                     value={newResource.name}
//                     onChange={(e) =>
//                       setNewResource((prev) => ({
//                         ...prev,
//                         name: e.target.value,
//                       }))
//                     }
//                     placeholder="Resource name"
//                     className={inputClasses}
//                   />

//                   <p className="text-[10px] text-gray-500 mt-1">
//                     Automatically generated from URL. You can edit it.
//                   </p>
//                 </div>

//                 <button
//                   type="button"
//                   onClick={handleAddResource}
//                   disabled={!newResource.name.trim() || !newResource.url.trim()}
//                   className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-dashed border-violet-400/40 text-xs text-violet-300 hover:bg-violet-500/10 disabled:opacity-40 transition"
//                 >
//                   <Plus size={14} />
//                   Add Resource
//                 </button>
//               </div>
//             </div>
//           )}

//           {/* SETTINGS TAB */}
//           {activeTab === "Settings" && (
//             <div className="space-y-5">
//               <div>
//                 <h3 className="text-sm font-semibold">Milestone Settings</h3>
//                 <p className="text-[11px] text-gray-400 mt-1">
//                   Configure how this milestone behaves.
//                 </p>
//               </div>

//               <div className="space-y-4">
//                 <div className="p-3 rounded-lg bg-[#191a24] border border-white/10">
//                   <p className="text-xs font-medium">Task completion</p>
//                   <p className="text-[11px] text-gray-400 mt-1">
//                     {completedTasks} of {nodeData?.task.length} tasks completed.
//                   </p>
//                 </div>

//                 <div>
//                   <label className={labelClasses}>Completion behavior</label>
//                   <select className={inputClasses}>
//                     <option>Manual completion</option>
//                     <option>Auto complete when all tasks are done</option>
//                   </select>
//                 </div>

//                 <div>
//                   <label className={labelClasses}>Visibility</label>
//                   <select className={inputClasses}>
//                     <option>Visible</option>
//                     <option>Hidden</option>
//                   </select>
//                 </div>

//                 <button
//                   type="button"
//                   // onClick={handleDelete}
//                   className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-red-500/30 text-red-400 text-xs hover:bg-red-500/10 transition"
//                 >
//                   <Trash2 size={14} />
//                   Delete Milestone
//                 </button>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Footer */}
//       {/* <div className="shrink-0 px-3 py-3 border-t border-white/10 bg-[#101117] flex items-center gap-2">
//         <button
//           type="button"
//           onClick={handleDelete}
//           className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg border border-[#414251] text-xs font-medium text-gray-200 hover:bg-red-500/10 hover:border-red-500/40 hover:text-red-400 transition-all"
//         >
//           <Trash2 size={15} />
//           Delete
//         </button>

//         <button
//           type="button"
//           onClick={handleSave}
//           className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-linear-to-r from-violet-600 to-purple-600 border border-violet-400/40 text-xs font-semibold text-white shadow-[0_0_12px_rgba(139,92,246,0.2)] hover:brightness-110 transition-all"
//         >
//           <Check size={16} />
//           Save Changes
//         </button>
//       </div> */}
//     </div>
//   );
// };

// export default EditNodeForm;

import { useEffect, useState } from "react";
import { DEFAULT_ACCENT, TABS, type TabName } from "./../roadmap.constants";
import DetailsTab from "./components/DetailsTab";
import TasksTab from "./components/TasksTab";
import ResourcesTab from "./components/ResourcesTab";
import SettingsTab from "./components/SettingsTab";
import type { RoadmapNodeI } from "../roadmap.types";

interface EditNodeFormProps {
  /** The node currently being edited (e.g. looked up from activeNodeID in the parent). */
  node: RoadmapNodeI;
  onDelete?: (nodeID: string) => void;
}

const EditNodeForm = ({ node: initialNode, onDelete }: EditNodeFormProps) => {
  const [activeTab, setActiveTab] = useState<TabName>("Details");
  const [node, setNode] = useState<RoadmapNodeI>(initialNode);
  const [isSaving, setIsSaving] = useState(false);

  // Reset local edits when a different node is selected
  useEffect(() => {
    setNode(initialNode);
    setActiveTab("Details");
  }, [initialNode._id]);

  const handleChange = (patch: Partial<RoadmapNodeI>) => {
    setNode((prev) => ({ ...prev, ...patch }));
  };

  const onSave = async (node: RoadmapNodeI) => {
    if (!node.title.trim()) return; // title is required

    // Drop temporary _ids so the backend creates real ones for new items
    // const payload = {
    //   title: node.title.trim(),
    //   description: node.description,
    //   icon: node.icon,
    //   accent_color: node.accent_color,
    //   expected_completion_time: node.expected_completion_time,
    //   completion_status: node.completion_status,
    //   task: node.task.map((t) =>
    //     isTempId(t._id) ? { task_name: t.task_name, completed: t.completed } : t,
    //   ),
    //   resources: node.resources.map((r) =>
    //     isTempId(r._id) ? { link_title: r.link_title, url: r.url } : r,
    //   ),
    // };

    // try {
    //   setIsSaving(true);
    //   const res = await fetch(`/api/roadmap-nodes/${node._id}`, {
    //     method: "PATCH",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify(payload),
    //   });

    //   if (!res.ok) throw new Error(`Save failed (${res.status})`);

    //   const saved: RoadmapNodeI = await res.json();
    //   // Update your store or cache here with `saved`, so the real _ids replace the temp ones
    // } catch (err) {
    //   console.error(err); // show a toast here
    // } finally {
    //   setIsSaving(false);
    // }
  };

  const accent = node.accent_color || DEFAULT_ACCENT;
  const tabProps = {
    node,
    onChange: handleChange,
    onSave: () => onSave?.(node),
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#101117] text-white border-l border-white/10 overflow-hidden">
      <div className="h-[calc(100vh-58px)] overflow-y-auto">
        {/* Header */}
        <div className="shrink-0 px-5 pt-5">
          <div className="flex items-center gap-2 mb-3">
            <span
              className="w-3 h-3 rounded-[3px]"
              style={{ backgroundColor: accent }}
            />
            <span
              className="text-[11px] font-semibold uppercase tracking-wide"
              style={{ color: accent }}
            >
              Milestone
            </span>
          </div>

          <h2 className="text-xl font-semibold text-white">{node.title}</h2>
        </div>

        {/* Tabs */}
        <div className="shrink-0 px-4 mt-4">
          <div className="grid grid-cols-4 p-1 bg-[#191a24] border border-white/10 rounded-xl gap-1">
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`
                  flex items-center justify-center gap-1.5
                  p-1 rounded-lg text-[11px]
                  transition-all duration-200
                  ${
                    activeTab === tab
                      ? "bg-[#29213f] text-white border border-violet-400 shadow-[0_0_10px_rgba(139,92,246,0.15)]"
                      : "text-gray-400 hover:text-white"
                  }
                `}
              >
                <span>{tab}</span>
                {tab === "Tasks" && (
                  <span className="text-[10px]">({node.task.length})</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 custom-scrollbar">
          {activeTab === "Details" && <DetailsTab {...tabProps} />}
          {activeTab === "Tasks" && <TasksTab {...tabProps} />}
          {activeTab === "Resources" && <ResourcesTab {...tabProps} />}
          {activeTab === "Settings" && (
            <SettingsTab {...tabProps} onDelete={() => onDelete?.(node._id)} />
          )}
        </div>
      </div>
    </div>
  );
};

export default EditNodeForm;
