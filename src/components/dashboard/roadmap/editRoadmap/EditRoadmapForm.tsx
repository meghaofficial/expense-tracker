import { Pencil, Trash2 } from "lucide-react";
import { inputClasses, labelClasses } from "../roadmap.utils";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import type { IconAsset, RoadmapI, RoadmapResponseI } from "../roadmap.types";
import RoadmapIconPicker from "../createRoadmap/RoadmapIconPicker";
import { roadmapDetailsDefault } from "../roadmap.defaults";
import { axiosPrivate } from "../../../../api/axios";
import { useNavigate } from "react-router-dom";

const EditRoadmapForm = ({
  initialData,
  setRoadmapList,
  setRoadmapData,
}: {
  initialData: Pick<
    RoadmapI,
    "_id" | "name" | "description" | "icon" | "expected_completion_time"
  >;
  setRoadmapList: Dispatch<SetStateAction<RoadmapI[]>>;
  setRoadmapData: Dispatch<SetStateAction<RoadmapResponseI | null>>;
}) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<Omit<RoadmapI, "nodes">>(
    roadmapDetailsDefault,
  );
  const [selectedIcon, setSelectedIcon] = useState<IconAsset | null>(null);
  const [iconChanged, setIconChanged] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleChange = (key: keyof RoadmapI, value: any) => {
    if (key === "icon") {
      setFormData((prev) => ({
        ...prev,
        icon: {
          value: value.value,
          icon_type: value.icon_type,
        },
      }));
      return;
    }

    if (key === "expected_completion_time") {
      setFormData((prev) => ({
        ...prev,
        expected_completion_time: {
          value: value.value,
          unit: value.unit,
        },
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Initialize form
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      name: initialData.name,
      description: initialData.description,
      expected_completion_time: {
        value: initialData.expected_completion_time.value,
        unit: initialData.expected_completion_time.unit,
      },
    }));

    const iconType = initialData.icon.icon_type;
    const iconVal = initialData.icon.value;

    const finalIconVal: IconAsset = {
      type: iconType,
    };

    if (iconType === "icon" && typeof iconVal === "string") {
      finalIconVal.icon = iconVal;
    } else if (
      (iconType === "upload" || iconType === "url") &&
      typeof iconVal === "string"
    ) {
      finalIconVal.src = iconVal;
    }

    setSelectedIcon(finalIconVal);
    setIconChanged(false);
  }, [initialData]);

  // Handle icon selection
  const handleIconSelect = (icon: IconAsset | null) => {
    setSelectedIcon(icon);
    setIconChanged(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setIsSubmitting(true);
      setError("");

      const payload = new FormData();

      payload.append("name", formData.name.trim());
      payload.append("description", formData.description.trim());

      payload.append(
        "expected_completion_time",
        JSON.stringify(formData.expected_completion_time),
      );

      // Send icon only if the user has changed it
      if (iconChanged) {
        if (!selectedIcon) {
          throw new Error("Please select an icon");
        }

        let iconValue = "";

        if (selectedIcon.type === "icon") {
          iconValue = selectedIcon.icon || "";
        } else if (selectedIcon.type === "url") {
          iconValue = selectedIcon.src || "";
        } else if (selectedIcon.type === "upload") {
          iconValue = selectedIcon.file?.name || "upload";

          if (!selectedIcon.file) {
            throw new Error("Please select an image to upload");
          }

          payload.append("iconFile", selectedIcon.file);
        }

        payload.append(
          "icon",
          JSON.stringify({
            value: iconValue,
            icon_type: selectedIcon.type,
          }),
        );
      }

      const response = await axiosPrivate.put(
        `/api/roadmap/${initialData._id}`,
        payload,
      );

      if (response.data.success) {
        const updated = response.data.data;
        setRoadmapData((prev) => (prev ? { ...prev, ...updated } : prev));
        setRoadmapList((prev) =>
          prev.map((item) =>
            item._id === updated._id ? { ...item, ...updated } : item,
          ),
        );

        setIconChanged(false);
      }
      setIconChanged(false);
    } catch (err: any) {
      console.error("Update roadmap error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to update roadmap",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    const shouldDelete = confirm(
      `Are you sure you want to delete this roapmap ${initialData.name}`,
    );
    if (!shouldDelete) return;
    setDeleteLoading(true);
    try {
      const response = await axiosPrivate.delete(
        `/api/roadmap/${initialData._id}`,
      );

      if (response.data.success) {
        navigate("/roadmap");
      }
    } catch (error) {
      console.error("Delete roadmap error:", error);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="w-full min-h-full bg-[#101117] border-l border-white/10 text-white">
      <form onSubmit={handleSubmit} className="max-w-2xl">
        <div className="p-5 h-[calc(100vh-120px)] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-2">
                <RoadmapIconPicker
                  selectedIcon={selectedIcon}
                  onSelect={handleIconSelect}
                />
              </div>

              <h2 className="text-xl font-bold">Edit Roadmap</h2>

              <p className="text-xs text-gray-500 mt-1">
                Update your roadmap information and preferences.
              </p>
            </div>
          </div>

          {/* Title */}
          <div className="mb-5">
            <label className={labelClasses}>
              Title <span className="text-red-400">*</span>
            </label>

            <input
              value={formData.name}
              onChange={(e) =>
                handleChange("name", e.target.value.slice(0, 50))
              }
              placeholder="Enter roadmap title"
              required
              className={inputClasses}
            />
          </div>

          {/* Description */}
          <div className="mb-3">
            <label className={labelClasses}>Description</label>

            <textarea
              value={formData.description}
              onChange={(e) =>
                handleChange("description", e.target.value.slice(0, 150))
              }
              placeholder="Describe what this roadmap covers..."
              rows={3}
              className={inputClasses}
            />
          </div>

          {/* Expected Duration */}
          <div>
            <label className={labelClasses}>Expected Duration</label>

            <div className="grid grid-cols-[1fr_1fr] gap-3">
              <div>
                <input
                  type="number"
                  min="0.1"
                  step="any"
                  value={formData.expected_completion_time.value}
                  onChange={(e) =>
                    handleChange("expected_completion_time", {
                      ...formData.expected_completion_time,
                      value: Number(e.target.value),
                    })
                  }
                  placeholder="Enter duration"
                  className={inputClasses}
                />
              </div>

              <div className="relative">
                <select
                  value={formData.expected_completion_time.unit}
                  onChange={(e) =>
                    handleChange("expected_completion_time", {
                      ...formData.expected_completion_time,
                      unit: e.target.value,
                    })
                  }
                  className={inputClasses}
                >
                  <option value="days">Days</option>
                  <option value="weeks">Weeks</option>
                  <option value="months">Months</option>
                  <option value="years">Years</option>
                </select>
              </div>
            </div>

            <p className="text-xs text-gray-500 mt-2">
              Set a realistic deadline for achieving your goal. You can use
              decimal values, such as 1.5 years.
            </p>
          </div>

          {error && <p className="text-xs text-red-400 mt-4">{error}</p>}
        </div>

        {/* Footer Actions */}
        <div className="shrink-0 px-3 py-3 border-t border-white/10 bg-[#101117] flex items-center gap-2 p-5">
          <button
            type="button"
            disabled={deleteLoading}
            className="w-full flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg border border-[#414251] text-xs font-medium text-gray-200 hover:bg-red-500/10 hover:border-red-500/40 hover:text-red-400 transition-all"
            onClick={handleDelete}
          >
            <Trash2 size={15} />
            {deleteLoading ? "Deleting..." : "Delete"}
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-linear-to-r from-violet-600 to-purple-600 border border-violet-400/40 text-xs text-white shadow-[0_0_12px_rgba(139,92,246,0.2)] hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Pencil size={13} />
            {isSubmitting ? "Updating..." : "Update"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditRoadmapForm;
