import { Trash2 } from "lucide-react";
import { inputClasses, labelClasses } from "./../../roadmap.constants";
import type {
  RoadmapI,
  RoadmapNodeI,
  RoadmapResponseI,
} from "./../../roadmap.types";
import { axiosPrivate } from "../../../../../api/axios";
import { useParams } from "react-router-dom";
import type { Dispatch, SetStateAction } from "react";

const SettingsTab = ({
  node,
  setRoadmapData,
  setRoadmapList,
}: {
  node: RoadmapNodeI;
  setRoadmapData: Dispatch<SetStateAction<RoadmapResponseI | null>>;
  setRoadmapList: Dispatch<SetStateAction<RoadmapI[]>>;
}) => {
  const completedTasks = node.task.filter((task) => task.completed).length;
  const { id } = useParams();

  const handleDeleteNode = async () => {
    if (!confirm(`Are you sure you want to delete the node "${node.title}"?`))
      return;

    // setDeletingNodeID(nodeID);
    try {
      const response = await axiosPrivate.delete(
        `/api/roadmap/${id}/node/${node._id}`,
      );

      if (response.data.success) {
        setRoadmapData((prev) => {
          if (!prev) return null;

          return {
            ...prev,
            nodes: response.data.data.nodes,
          };
        });
        setRoadmapList((prev) =>
          prev.map((d) =>
            d._id === id
              ? {
                  ...d,
                  nodes_count: (d.nodes_count ?? 0) - 1,
                }
              : d,
          ),
        );
      }
    } catch (error) {
      console.error(error);
    } finally {
      // setDeletingNodeID(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-sm font-semibold">Milestone Settings</h3>
        <p className="text-[11px] text-gray-400 mt-1">
          Configure how this milestone behaves.
        </p>
      </div>

      <div className="space-y-4">
        <div className="p-3 rounded-lg bg-[#191a24] border border-white/10">
          <p className="text-xs font-medium">Task completion</p>
          <p className="text-[11px] text-gray-400 mt-1">
            {completedTasks} of {node.task.length} tasks completed.
          </p>
        </div>

        <div>
          <label className={labelClasses}>Completion behavior</label>
          <select className={inputClasses}>
            <option>Manual completion</option>
            <option>Auto complete when all tasks are done</option>
          </select>
        </div>

        <div>
          <label className={labelClasses}>Visibility</label>
          <select className={inputClasses}>
            <option>Visible</option>
            <option>Hidden</option>
          </select>
        </div>

        {/* <SaveButton onClick={onSave} label="Save settings" /> */}

        <button
          type="button"
          onClick={handleDeleteNode}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-red-500/30 text-red-400 text-xs hover:bg-red-500/10 transition"
        >
          <Trash2 size={14} />
          Delete Milestone
        </button>
      </div>
    </div>
  );
};

export default SettingsTab;
