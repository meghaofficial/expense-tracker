import { type Dispatch, type SetStateAction } from "react";
import { TABS, type TabName } from "./../roadmap.constants";
import DetailsTab from "./components/DetailsTab";
import TasksTab from "./components/TasksTab";
import ResourcesTab from "./components/ResourcesTab";
import type {
  RoadmapI,
  RoadmapNodeI,
  RoadmapResponseI,
} from "../roadmap.types";

interface EditNodeFormProps {
  activeNode: RoadmapNodeI;
  order: number;
  setRoadmapData: Dispatch<SetStateAction<RoadmapResponseI | null>>;
  setActiveNode: Dispatch<SetStateAction<RoadmapNodeI>>;
  setRoadmapList: Dispatch<SetStateAction<RoadmapI[]>>;
  activeTab: TabName;
  setActiveTab: Dispatch<SetStateAction<TabName>>;
}

const EditNodeForm = ({
  activeNode,
  order,
  setRoadmapData,
  setActiveNode,
  setRoadmapList,
  activeTab,
  setActiveTab,
}: EditNodeFormProps) => {
  const handleChange = (patch: Partial<RoadmapNodeI>) => {
    setActiveNode((prev) => ({ ...prev, ...patch }));
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#101117] text-white border-l border-white/10 overflow-hidden">
      <div className="h-[calc(100vh-58px)] overflow-y-auto">
        {/* Header */}
        <div className="shrink-0 px-5 pt-5 flex items-end gap-2">
          <h2 className="text-xl font-semibold text-white">
            {activeNode.title}
          </h2>
        </div>

        {/* Tabs */}
        <div className="shrink-0 px-4 mt-4">
          <div className="grid grid-cols-3 p-1 bg-[#191a24] border border-white/10 rounded-xl gap-1">
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                disabled={
                  (tab === "Tasks" || tab === "Resources") && !activeNode._id
                }
                onClick={() => setActiveTab(tab)}
                className={`
                  flex items-center justify-center gap-1.5
                  p-1 rounded-lg text-[11px]
                  transition-all duration-200
                  ${
                    activeTab === tab
                      ? "bg-[#29213f] text-white border border-violet-400 shadow-[0_0_10px_rgba(139,92,246,0.15)]"
                      : `${!((tab === "Tasks" || tab === "Resources") && !activeNode._id) ? "hover:text-white text-gray-400" : "text-gray-500 cursor-not-allowed"}`
                  }
                `}
              >
                <span>{tab}</span>
                {tab === "Tasks" && activeNode.task.length > 0 && (
                  <span className="text-[10px]">
                    ({activeNode.task.length})
                  </span>
                )}
                {tab === "Resources" && activeNode.resources.length > 0 && (
                  <span className="text-[10px]">
                    ({activeNode.resources.length})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar">
          {activeTab === "Details" && (
            <DetailsTab
              activeNode={activeNode}
              onChange={handleChange}
              order={order}
              setRoadmapData={setRoadmapData}
              setRoadmapList={setRoadmapList}
              setActiveNode={setActiveNode}
              setActiveTab={setActiveTab}
            />
          )}
          {activeTab === "Tasks" && (
            <div className="px-5 py-4">
              <TasksTab
                activeNode={activeNode}
                setRoadmapData={setRoadmapData}
              />
            </div>
          )}
          {activeTab === "Resources" && (
            <div className="px-5 py-4">
              <ResourcesTab
                activeNode={activeNode}
                onChange={handleChange}
                setRoadmapData={setRoadmapData}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditNodeForm;
