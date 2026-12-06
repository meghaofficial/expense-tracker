import { useState, type Dispatch, type SetStateAction } from "react";
import { ChevronDown, Layers } from "lucide-react";
import type {
  NodeTabProps,
  RoadmapI,
  RoadmapNodeI,
  RoadmapResponseI,
} from "../../roadmap.types";
import {
  accentColors,
  DEFAULT_ACCENT,
  iconOptions,
  inputClasses,
  labelClasses,
  type TabName,
} from "../../roadmap.constants";
import SaveButton from "./SaveButton";
import { useParams } from "react-router-dom";
import { createRoadmapNodeAPI } from "../../roadmap.api";
import { roadmapNodeDefault } from "../../roadmap.defaults";

const DetailsTab = ({
  node,
  onChange,
  onSave,
  order,
  setRoadmapData,
  setNode,
  setActiveNode,
  setActiveTab,
  setRoadmapList,
}: NodeTabProps & {
  order: number;
  setRoadmapData: Dispatch<SetStateAction<RoadmapResponseI | null>>;
  setNode: Dispatch<SetStateAction<RoadmapNodeI>>;
  setRoadmapList: Dispatch<SetStateAction<RoadmapI[]>>;
  setActiveNode: Dispatch<SetStateAction<RoadmapNodeI>>;
  setActiveTab: Dispatch<SetStateAction<TabName>>;
}) => {
  const [showIconPicker, setShowIconPicker] = useState(false);
  const { id } = useParams();

  const [loading, setLoading] = useState(false);

  const accent = node.accent_color || DEFAULT_ACCENT;
  const SelectedIcon =
    iconOptions.find((item) => item.name === node.icon?.value)?.icon || Layers;

  const handleNodeCreated = (newNode: RoadmapNodeI) => {
    setRoadmapData((prev) => {
      if (!prev) return prev;

      const shifted = prev.nodes
        .filter((n) => n._id !== newNode._id) // guard against duplicates
        .map((n) =>
          n.order >= newNode.order ? { ...n, order: n.order + 1 } : n,
        );

      return {
        ...prev,
        nodes: [...shifted, newNode].sort((a, b) => a.order - b.order),
      };
    });
  };

  const handleCreateNode = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const response = await createRoadmapNodeAPI({
        roadmapID: id,
        title: node.title,
        description: node.description,
        accent_color: node.accent_color,
        icon: {
          value: node.icon.value,
          icon_type: "icon",
        },
        order,
      });

      const data = response?.data;

      if (response.success) {
        handleNodeCreated(data); // json.data is the new node from your controller
        setNode(roadmapNodeDefault);
        setActiveNode(response.data);
        setActiveTab("Tasks");
        setRoadmapList((prev) =>
          prev.map((d) =>
            d._id === id
              ? {
                  ...d,
                  nodes_count: (d.nodes_count ?? 0) + 1,
                }
              : d,
          ),
        );
      }
    } catch (error) {
      console.error("Failed to create node:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Title */}
      <div>
        <label className={labelClasses}>
          Title <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={node.title}
          onChange={(e) => onChange({ title: e.target.value })}
          className={inputClasses}
          placeholder="Enter milestone title"
        />
      </div>

      {/* Description */}
      <div>
        <label className={labelClasses}>Description</label>
        <textarea
          rows={3}
          value={node.description}
          onChange={(e) => onChange({ description: e.target.value })}
          className={`${inputClasses} resize-y`}
          placeholder="Describe this milestone..."
        />
      </div>

      {/* Icon and Accent Color */}
      <div className="grid grid-cols-2 gap-4">
        {/* Icon picker */}
        <div>
          <label className={labelClasses}>Icon</label>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowIconPicker((prev) => !prev)}
              className={`${inputClasses} flex items-center justify-between`}
            >
              <div className="flex items-center gap-2">
                <SelectedIcon size={19} style={{ color: accent }} />
                <span className="text-xs capitalize">{node.icon?.value}</span>
              </div>

              <ChevronDown
                size={14}
                className={`text-gray-400 transition-transform ${
                  showIconPicker ? "rotate-180" : ""
                }`}
              />
            </button>

            {showIconPicker && (
              <div className="absolute z-50 top-full mt-2 left-0 w-60 p-3 rounded-xl bg-[#191a24] border border-white/10 shadow-2xl">
                <p className="text-[11px] text-gray-400 mb-3">Select an icon</p>

                <div className="grid grid-cols-5 gap-2">
                  {iconOptions.map(({ name, icon: Icon }) => {
                    const selected = node.icon?.value === name;

                    return (
                      <button
                        key={name}
                        type="button"
                        title={name}
                        onClick={() => {
                          onChange({ icon: { ...node.icon, value: name } });
                          setShowIconPicker(false);
                        }}
                        className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                          selected
                            ? "bg-violet-500/20 border border-violet-400"
                            : "bg-white/4 border border-transparent hover:bg-white/10"
                        }`}
                      >
                        <Icon size={19} style={{ color: accent }} />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Accent color (stored as hex in `accent_color`) */}
        <div>
          <label className={labelClasses}>Accent Color</label>

          <div className="relative">
            <select
              value={accent}
              onChange={(e) => onChange({ accent_color: e.target.value })}
              className={`${inputClasses} appearance-none pl-9 pr-8`}
            >
              {accentColors.map((color) => (
                <option key={color.value} value={color.value}>
                  {color.name}
                </option>
              ))}
            </select>

            <span
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 rounded-sm border border-white/20 pointer-events-none"
              style={{ backgroundColor: accent }}
            />
            <ChevronDown
              size={14}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
          </div>
        </div>
      </div>

      <SaveButton onClick={handleCreateNode} loading={loading} />
    </div>
  );
};

export default DetailsTab;
