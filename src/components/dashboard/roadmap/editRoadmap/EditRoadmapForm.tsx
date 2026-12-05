import { ChevronDown, Clock, Pencil, Trash2 } from "lucide-react";
import {
  categories,
  durations,
  iconOptions,
  inputClasses,
  labelClasses,
} from "../roadmap.utils";
import { useEffect, useState } from "react";
import type { RoadmapI } from "../roadmap.types";

type RoadmapFormData = {
  title: string;
  description: string;
  icon: string;
  expectedDuration: string;
  category: string;
};

const EditRoadmapForm = ({
  initialData,
}: {
  initialData: Pick<
    RoadmapI,
    | "_id"
    | "name"
    | "description"
    | "icon"
    | "category"
    | "expected_completion_time"
  >;
}) => {
  const [formData, setFormData] = useState<RoadmapFormData>({
    title: initialData.name,
    description: initialData.description,
    icon: "Database",
    expectedDuration: "2 Months",
    category: initialData.category,
  });
  const [showIconDropdown, setShowIconDropdown] = useState(false);
  const selectedIcon =
    iconOptions.find((item) => item.value === formData.icon) || iconOptions[0];
  const SelectedIcon = selectedIcon.Icon;

  const updateField = (field: keyof RoadmapFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // onSave(formData);
  };

  return (
    <div className="w-full min-h-full bg-[#101117] border-l border-white/10 text-white">
      <form onSubmit={handleSubmit} className="max-w-2xl">
        <div className="p-5 h-[calc(100vh-120px)] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-3 h-3 rounded-[3px] bg-violet-500" />
                <span className="text-[11px] font-bold tracking-widest text-violet-400">
                  ROADMAP
                </span>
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
              value={formData.title}
              onChange={(e) => updateField("title", e.target.value)}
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
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Describe what this roadmap covers..."
              rows={3}
              className={inputClasses}
            />
          </div>

          {/* Icon Selector */}
          <div className="relative mb-6">
            <label className={labelClasses}>Icon</label>

            <button
              type="button"
              onClick={() => setShowIconDropdown((prev) => !prev)}
              // className="w-full h-[52px] px-4 flex items-center justify-between gap-2 rounded-xl bg-[#191a24] border border-[#414250] hover:border-violet-500 transition-colors"
              className={`${inputClasses} flex items-center`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <SelectedIcon size={12} className="text-violet-400 shrink-0" />
                <span className="text-sm truncate">{selectedIcon.label}</span>
              </span>
              <ChevronDown size={17} className="text-gray-400" />
            </button>

            {showIconDropdown && (
              <div className="absolute left-0 top-full mt-2 w-full bg-[#1b1c27] border border-white/10 rounded-xl shadow-xl z-20 p-1 max-h-56 overflow-y-auto">
                {iconOptions.map(({ label, value, Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      updateField("icon", value);
                      setShowIconDropdown(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                      formData.icon === value
                        ? "bg-violet-500/15 text-violet-300"
                        : "text-gray-300 hover:bg-white/5"
                    }`}
                  >
                    <Icon size={19} />
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Category */}
          <div className="mb-6">
            <label className={labelClasses}>Category</label>
            <div className="relative">
              <select
                value={formData.category}
                onChange={(e) => updateField("category", e.target.value)}
                // className="appearance-none w-full h-[52px] px-4 pr-9 rounded-xl bg-[#191a24] border border-[#414250] outline-none text-sm focus:border-violet-500 transition-colors"
                className={inputClasses}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Expected Duration */}
          <div>
            <label className={labelClasses}>Expected Duration</label>

            <div className="relative">
              <Clock
                size={19}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-violet-400"
              />
              <select
                value={formData.expectedDuration}
                onChange={(e) =>
                  updateField("expectedDuration", e.target.value)
                }
                // className="appearance-none w-full h-[52px] pl-12 pr-10 rounded-xl bg-[#191a24] border border-[#414250] outline-none text-sm focus:border-violet-500 transition-colors"
                className={`${inputClasses} pl-8 py-1`}
              >
                {durations.map((duration) => (
                  <option key={duration} value={duration}>
                    {duration}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="shrink-0 px-3 py-3 border-t border-white/10 bg-[#101117] flex items-center gap-2 p-5">
          <button
            type="button"
            // onClick={handleDelete}
            className="w-full flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg border border-[#414251] text-xs font-medium text-gray-200 hover:bg-red-500/10 hover:border-red-500/40 hover:text-red-400 transition-all"
          >
            <Trash2 size={15} />
            Delete
          </button>

          <button
            type="button"
            // onClick={handleSave}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-linear-to-r from-violet-600 to-purple-600 border border-violet-400/40 text-xs text-white shadow-[0_0_12px_rgba(139,92,246,0.2)] hover:brightness-110 transition-all"
          >
            <Pencil size={13} />
            Save
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditRoadmapForm;
