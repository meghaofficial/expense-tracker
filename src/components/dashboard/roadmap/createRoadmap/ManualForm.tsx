import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { IconAsset, RoadmapI } from "../roadmap.types";
import RoadmapIconPicker from "./RoadmapIconPicker";
import { axiosPrivate } from "../../../../api/axios";
import CircleLoader from "../../../loaders/CircleLoader";
import { roadmapDetailsDefault } from "../roadmap.defaults";
import Button from "../../../shared/Button";
import { inputClasses } from "../roadmap.styles";
import Input from "../../../shared/Input";

const ManualForm = ({ getRoadmaps }: { getRoadmaps: () => void }) => {
  const navigate = useNavigate();
  const [selectedIcon, setSelectedIcon] = useState<IconAsset | null>({
    icon: "tabler:code",
    id: "tabler:code",
    name: "Code",
    type: "icon",
  });
  const [loading, setLoading] = useState(false);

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
      <Input
        label="Roadmap Name"
        value={formData.name}
        onChange={(value) => handleChange("name", value.slice(0, 50))}
        placeholder="e.g. DevOps"
        required
        // error={errors.name}
      />

      {/* Description */}
      <Input
        type="textarea"
        label="Description"
        value={formData.description}
        onChange={(value) => handleChange("description", value.slice(0, 150))}
        placeholder="e.g. DevOps concepts from basics to intermediate level"
        rows={3}
        maxLength={150}
      />

      {/* Category */}
      {/* <div>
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
      </div> */}

      {/* Expected Duration */}
      <Input
        type="group"
        label="Expected Duration"
        description="Set a realistic deadline for achieving your goal. You can use decimal values, such as 1.5 years."
      >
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
      </Input>

      <div className="flex justify-end">
        <Button
          type="solid"
          onClick={() => {
            if (!loading) {
              handleCreate();
            }
          }}
        >
          {loading ? <CircleLoader /> : <span>Create Roadmap</span>}
        </Button>
      </div>
    </div>
  );
};

export default ManualForm;
