import { Trash2 } from "lucide-react";
import { inputClasses, labelClasses } from "./../../roadmap.constants";
import type { NodeTabProps } from "./../../roadmap.types";
import SaveButton from "./SaveButton";

interface SettingsTabProps extends NodeTabProps {
  onDelete?: () => void;
}

const SettingsTab = ({ node, onSave, onDelete }: SettingsTabProps) => {
  const completedTasks = node.task.filter((task) => task.completed).length;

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

        <SaveButton onClick={onSave} label="Save settings" />

        <button
          type="button"
          onClick={onDelete}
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
