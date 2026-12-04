import { useEffect, useState } from "react";
import { ChevronDown, CalendarDays, BriefcaseBusiness } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { IconAsset, RoadmapI } from "../roadmap.types";
import RoadmapIconPicker from "./RoadmapIconPicker";
import { axiosPrivate } from "../../../../api/axios";
import CircleLoader from "../../../loaders/CircleLoader";
import { roadmapDetailsDefault } from "../roadmap.defaults";

const ManualForm = ({ getRoadmaps }: { getRoadmaps: () => void }) => {
  const navigate = useNavigate();
  const [selectedIcon, setSelectedIcon] = useState<IconAsset | null>(null);
  const [loading, setLoading] = useState(false);

  const selectClasses =
    "w-full appearance-none bg-[#191923] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-gray-200 outline-none hover:border-violet-400/40 focus:border-violet-400 transition-all cursor-pointer";

  const [formData, setFormData] = useState<RoadmapI>(roadmapDetailsDefault);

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

  const handleCreate = async () => {
    setLoading(true);

    try {
      const payload = new FormData();

      payload.append("name", formData.name);
      payload.append("description", formData.description);
      payload.append("category", formData.category);
      payload.append("build", "manual");

      const isUpload = formData.icon.icon_type === "upload";

      // Send icon metadata
      payload.append(
        "icon",
        JSON.stringify({
          value: isUpload ? "" : formData.icon.value,
          icon_type: formData.icon.icon_type,
        }),
      );

      // Send image only when icon type is upload
      if (isUpload) {
        if (!((formData.icon.value as any) instanceof File)) {
          throw new Error("Please select a valid icon image");
        }

        payload.append("iconFile", formData.icon.value);
      }

      payload.append(
        "expected_completion_time",
        JSON.stringify(formData.expected_completion_time),
      );

      const response = await axiosPrivate.post("/api/roadmap", payload);

      if (response.data.success) {
        setFormData(roadmapDetailsDefault);

        await getRoadmaps();

        navigate(`/roadmap/${response.data.data._id}/edit`);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let val;
    if (selectedIcon?.type === "url") val = selectedIcon.src;
    else if (selectedIcon?.type === "icon") val = selectedIcon?.icon;
    else if (selectedIcon?.type === "upload") val = selectedIcon?.file;
    handleChange("icon", {
      ...formData.icon,
      value: val,
      icon_type: selectedIcon?.type,
    });
  }, [selectedIcon]);

  return (
    <div className="pb-5">
      <RoadmapIconPicker
        selectedIcon={selectedIcon}
        onSelect={setSelectedIcon}
      />
      {/* Roadmap Name */}
      <div className="mt-6">
        <label className="flex items-center gap-1 text-sm font-medium text-gray-200 mb-2">
          Roadmap name
          <span className="text-red-400">*</span>
        </label>

        <input
          type="text"
          value={formData.name}
          onChange={(e) => handleChange("name", e.target.value.slice(0, 50))}
          maxLength={80}
          placeholder="e.g. DevOps"
          className="w-full rounded-xl bg-[#191923] border border-white/15 focus:border-violet-400/70 outline-none text-sm text-white placeholder:text-gray-500 px-4 py-3 transition-all"
        />

        <div className="flex justify-end mt-1">
          <span className="text-[11px] text-gray-500">
            {formData.name.length}/80
          </span>
        </div>
      </div>

      {/* Description */}
      <div className="mt-4">
        <label className="text-sm font-medium text-gray-200 mb-2 block">
          Description
          <span className="text-xs text-gray-500 ml-2">(optional)</span>
        </label>

        <textarea
          value={formData.description}
          onChange={(e) =>
            handleChange("description", e.target.value.slice(0, 150))
          }
          placeholder="e.g. DevOps concepts from basics to intermediate level"
          rows={3}
          className="w-full resize-none rounded-xl bg-[#191923] border border-white/15 focus:border-violet-400/70 outline-none text-sm text-white placeholder:text-gray-500 p-3 transition-all"
        />

        <div className="flex justify-end mt-1">
          <span className="text-[11px] text-gray-500">
            {formData.description.length}/500
          </span>
        </div>
      </div>

      {/* Category */}
      <div>
        <label className="flex items-center gap-2 text-sm font-medium text-gray-200 mb-2">
          <BriefcaseBusiness size={16} />
          Category
        </label>

        <input
          type="text"
          value={formData.category}
          onChange={(e) =>
            handleChange("category", e.target.value.slice(0, 50))
          }
          placeholder="e.g. Development"
          maxLength={50}
          className="w-full bg-[#191923] border border-white/10 hover:border-violet-400/40 focus:border-violet-400 rounded-xl px-4 py-3 text-sm text-gray-200 placeholder:text-gray-500 outline-none transition-all"
        />
      </div>

      {/* Expected Duration */}
      <div className="mt-6">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-200 mb-2">
          <CalendarDays size={16} />
          Expected completion time
          <span className="text-xs text-gray-500">(optional)</span>
        </label>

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
              className="w-full bg-[#191923] border border-white/10 focus:border-violet-400 rounded-xl px-4 py-3 text-sm text-white placeholder:text-gray-500 outline-none transition-all"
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
              className={selectClasses}
            >
              <option value="days">Days</option>
              <option value="weeks">Weeks</option>
              <option value="months">Months</option>
              <option value="years">Years</option>
            </select>

            <ChevronDown
              size={16}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
          </div>
        </div>

        <p className="text-xs text-gray-500 mt-2">
          Set a realistic deadline for achieving your goal. You can use decimal
          values, such as 1.5 years.
        </p>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            if (!loading) {
              handleCreate();
            }
          }}
          disabled={!formData.name.trim()}
          className="w-fit min-w-30 px-4 mt-6 flex items-center justify-center gap-2.5 py-2.5 rounded-xl text-[12px] font-semibold text-white bg-linear-to-r from-indigo-600 via-violet-600 to-purple-600 border border-violet-400/40 shadow-[0_0_18px_rgba(139,92,246,0.25)] hover:shadow-[0_0_25px_rgba(139,92,246,0.45)] hover:brightness-110 active:scale-[0.99] disabled:opacity-40 transition-all duration-200"
        >
          {loading ? <CircleLoader /> : <span>Create Roadmap</span>}
        </button>
      </div>
    </div>
  );
};

export default ManualForm;
