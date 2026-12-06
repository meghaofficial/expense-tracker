import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { DEFAULT_ACCENT, TABS, type TabName } from "./../roadmap.constants";
import DetailsTab from "./components/DetailsTab";
import TasksTab from "./components/TasksTab";
import ResourcesTab from "./components/ResourcesTab";
import SettingsTab from "./components/SettingsTab";
import type { RoadmapNodeI, RoadmapResponseI } from "../roadmap.types";

interface EditNodeFormProps {
  /** The node currently being edited (e.g. looked up from activeNodeID in the parent). */
  node: RoadmapNodeI;
  onDelete?: (nodeID: string) => void;
  order: number;
  setRoadmapData: Dispatch<SetStateAction<RoadmapResponseI | null>>;
  getRoadmaps: () => void;
  setActiveNode: Dispatch<SetStateAction<RoadmapNodeI>>;
  getRoadmapDetails: () => void;
}

const EditNodeForm = ({
  node: initialNode,
  onDelete,
  order,
  setRoadmapData,
  getRoadmaps,
  setActiveNode,
  getRoadmapDetails,
}: EditNodeFormProps) => {
  const [activeTab, setActiveTab] = useState<TabName>("Details");
  const [node, setNode] = useState<RoadmapNodeI>(initialNode);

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
          {activeTab === "Details" && (
            <DetailsTab
              {...tabProps}
              order={order}
              setRoadmapData={setRoadmapData}
              setNode={setNode}
              getRoadmaps={getRoadmaps}
              setActiveNode={setActiveNode}
              setActiveTab={setActiveTab}
            />
          )}
          {activeTab === "Tasks" && (
            <TasksTab {...tabProps} getRoadmapDetails={getRoadmapDetails} />
          )}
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
