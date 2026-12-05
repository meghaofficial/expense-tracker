import type { DurationUnit, RoadmapI, RoadmapIconType } from "./roadmap.types";

// export const roadmapFormDefault = {
//   name: "",
//   description: "",
//   icon: { value: "lucide:code-2", icon_type: "icon" },
//   category: "",
//   expected_completion_time: { value: 90, unit: "days" },
// };

export const roadmapDetailsDefault: RoadmapI = {
  name: "",
  description: "",
  icon: { value: "lucide:code-2", icon_type: "icon" },
  category: "",
  expected_completion_time: { value: 90, unit: "days" },
  nodes: [],
};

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
