import type { DurationUnit, RoadmapIconType } from "./roadmap.types";

export const roadmapNodeDefault = {
  _id: "", // temporary; replaced by the server's id after saving
  roadmapID: "",
  title: "Untitled milestone",
  description: "",
  icon: {
    value: "layers",
    icon_type: "lucide" as RoadmapIconType, // use your enum's real member
    s3_key: "",
  },
  accent_color: "#3B9EFF",
  task: [],
  resources: [],
  expected_completion_time: { value: 1, unit: "week" as DurationUnit }, // your enum's real member
  order: -1,
  completion_status: {
    status: false,
    last_updated_at: null,
  },
};
