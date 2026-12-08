import { useState, type Dispatch, type SetStateAction } from "react";
import { ChevronDown, Layers, Pencil, Trash2 } from "lucide-react";
import type {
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
import { useParams } from "react-router-dom";
import { createRoadmapNodeAPI } from "../../roadmap.api";
import { roadmapNodeDefault } from "../../roadmap.defaults";
import { axiosPrivate } from "../../../../../api/axios";

const DetailsTab = ({
  activeNode,
  setActiveNode,
  onChange,
  order,
  setRoadmapData,
  setActiveTab,
  setRoadmapList,
}: {
  activeNode: RoadmapNodeI;
  setActiveNode: Dispatch<SetStateAction<RoadmapNodeI>>;
  onChange: (patch: Partial<RoadmapNodeI>) => void;
  order: number;
  setRoadmapData: Dispatch<SetStateAction<RoadmapResponseI | null>>;
  setRoadmapList: Dispatch<SetStateAction<RoadmapI[]>>;
  setActiveTab: Dispatch<SetStateAction<TabName>>;
}) => {
  const [showIconPicker, setShowIconPicker] = useState(false);
  const { id } = useParams();

  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  const accent = activeNode.accent_color || DEFAULT_ACCENT;
  const SelectedIcon =
    iconOptions.find((item) => item.name === activeNode.icon?.value)?.icon ||
    Layers;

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

  const handleDeleteNode = async () => {
    if (
      !confirm(
        `Are you sure you want to delete the node "${activeNode.title}"?`,
      )
    )
      return;

    setDeleteLoading(true);
    try {
      const response = await axiosPrivate.delete(
        `/api/roadmap/${id}/node/${activeNode._id}`,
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
        setActiveNode(roadmapNodeDefault);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleCreateNode = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const response = await createRoadmapNodeAPI({
        roadmapID: id,
        title: activeNode.title,
        description: activeNode.description,
        accent_color: activeNode.accent_color,
        icon: {
          value: activeNode.icon.value,
          icon_type: "icon",
        },
        order,
      });

      const data = response?.data;

      if (response.success) {
        handleNodeCreated(data); // json.data is the new node from your controller
        setActiveNode(roadmapNodeDefault);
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

  const handleUpdateNode = async () => {
    if (!activeNode.title.trim()) return;

    setUpdateLoading(true);
    try {
      const response = await axiosPrivate.patch(
        `/api/roadmap/${id}/node/${activeNode._id}`,
        {
          title: activeNode.title,
          description: activeNode.description,
          accent_color: activeNode.accent_color,
          icon: activeNode.icon,
        },
      );

      if (response.data.success) {
        const updated = response.data.data;

        setActiveNode(updated);
        setRoadmapData((prev) =>
          prev
            ? {
                ...prev,
                nodes: prev.nodes.map((n) =>
                  n._id === updated._id ? updated : n,
                ),
              }
            : prev,
        );
      }
    } catch (error) {
      console.error(error);
    } finally {
      setUpdateLoading(false);
    }
  };

  return (
    <div className="w-full min-h-full bg-[#101117] border-l border-white/10 text-white">
      <div className="h-[calc(100vh-220px)] px-5 py-4 space-y-4 overflow-y-auto">
        {/* Title */}
        <div>
          <label className={labelClasses}>
            Title <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={activeNode.title}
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
            value={activeNode.description}
            onChange={(e) => onChange({ description: e.target.value })}
            className={`${inputClasses} resize-y`}
            placeholder="Describe this milestone..."
          />
        </div>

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
                <span className="text-xs capitalize">
                  {activeNode.icon?.value}
                </span>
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
                    const selected = activeNode.icon?.value === name;

                    return (
                      <button
                        key={name}
                        type="button"
                        title={name}
                        onClick={() => {
                          onChange({
                            icon: { ...activeNode.icon, value: name },
                          });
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
        {/* <div>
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
        </div> */}
        <div>
          <label className={labelClasses}>Accent Color</label>

          <div className="grid grid-cols-10 gap-8 mt-2">
            {accentColors.map((color) => (
              <button
                key={color.value}
                type="button"
                title={color.name}
                aria-label={color.name}
                onClick={() => {
                  onChange({ accent_color: color.value });
                }}
                className={`w-7 h-7 rounded-lg border-2 transition-all duration-200
          hover:scale-110
          ${
            accent === color.value
              ? "border-white ring-2 ring-violet-500/50 scale-110"
              : "border-white/10 hover:border-white/40"
          }`}
                style={{ backgroundColor: color.value }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      {activeNode._id ? (
        <div className="shrink-0 px-3 py-3 border-t border-white/10 bg-[#101117] flex items-center gap-2 p-5">
          <button
            type="button"
            disabled={deleteLoading}
            className="w-full flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg border border-[#414251] text-xs font-medium text-gray-200 hover:bg-red-500/10 hover:border-red-500/40 hover:text-red-400 transition-all"
            onClick={handleDeleteNode}
          >
            <Trash2 size={15} />
            Delete
          </button>

          <button
            type="submit"
            disabled={updateLoading}
            onClick={handleUpdateNode}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-linear-to-r from-violet-600 to-purple-600 border border-violet-400/40 text-xs text-white shadow-[0_0_12px_rgba(139,92,246,0.2)] hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Pencil size={13} />
            {loading ? "Updating..." : "Update"}
          </button>
        </div>
      ) : (
        <div className="shrink-0 px-3 py-3 border-t border-white/10 bg-[#101117] flex items-center gap-2 p-5">
          <button
            // type="submit"
            // disabled={isSubmitting}
            onClick={handleCreateNode}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-linear-to-r from-violet-600 to-purple-600 border border-violet-400/40 text-xs text-white shadow-[0_0_12px_rgba(139,92,246,0.2)] hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {/* <Pencil size={13} /> */}
            {loading ? "Creating..." : "Create"}
          </button>
        </div>
      )}
    </div>
  );
};

export default DetailsTab;
