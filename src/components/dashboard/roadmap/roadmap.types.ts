export type RoadmapIconType = "url" | "upload" | "icon";

export type IconAsset = {
  id?: string;
  name?: string;
  type?: RoadmapIconType;
  icon?: string;
  src?: string;
  file?: File;
};

export type PreviousIcon = IconAsset;

export type DurationUnit = "days" | "weeks" | "months" | "years";

export type Tab = "explore" | "upload" | "url";

export type RoadmapBuildType = "manual" | "ai";

export type RoadmapStatus = "Pending" | "In Progress" | "Completed";

export interface RoadmapIcon {
  value: string | File;
  icon_type: RoadmapIconType;
}

// Icon returned by the backend
export interface RoadmapIconResponse {
  value: string;
  icon_type: RoadmapIconType;
  s3_key: string;
}

export interface ExpectedCompletionTime {
  value: number;
  unit: DurationUnit;
}

// Individual task inside a node
export interface RoadmapTask {
  _id: string;
  task_name: string;
  completed: boolean;
}

// Individual resource inside a node
export interface RoadmapResource {
  _id: string;
  link_title: string;
  url: string;
}

// Node completion tracking
export interface NodeCompletionStatus {
  status: boolean;
  last_updated_at: string | null;
}

// Individual roadmap node
export interface RoadmapNodeI {
  _id: string;
  userID?: string;
  roadmapID: string;
  title: string;
  description: string;
  icon: RoadmapIconResponse;
  accent_color: string;
  task: RoadmapTask[];
  resources: RoadmapResource[];
  expected_completion_time?: ExpectedCompletionTime;
  order: number;
  completion_status: NodeCompletionStatus;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
}

// Existing roadmap type
export interface RoadmapI {
  _id?: string;
  name: string;
  description: string;
  icon: RoadmapIcon;
  category: string;
  expected_completion_time: ExpectedCompletionTime;
  nodes?: RoadmapNodeI[];
  nodes_count?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Complete roadmap returned by GET API
export interface RoadmapResponseI extends Omit<
  RoadmapI,
  "icon" | "createdAt" | "updatedAt"
> {
  _id: string;
  icon: RoadmapIconResponse;
  status: RoadmapStatus;
  createdAt: string;
  updatedAt: string;
  __v: number;
  nodes: RoadmapNodeI[];
}

// GET roadmap API response
export interface GetRoadmapResponseI {
  success: boolean;
  message: string;
  data: RoadmapResponseI;
}

export interface NodeTabProps {
  node: RoadmapNodeI;
  onChange: (patch: Partial<RoadmapNodeI>) => void;
  onSave?: () => void;
}
