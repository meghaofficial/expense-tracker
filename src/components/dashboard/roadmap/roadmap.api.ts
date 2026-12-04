import { axiosPrivate } from "../../../api/axios";

export const createRoadmapNodeAPI = async (data: {
  roadmapID: string;
  title: string;
  description?: string;
  accent_color?: string;
  icon: {
    value: string;
    icon_type: "url" | "upload" | "icon";
  };
  order?: number;
  iconFile?: File;
}) => {
  const formData = new FormData();

  formData.append("roadmapID", data.roadmapID);
  formData.append("title", data.title);
  formData.append("description", data.description || "");
  formData.append("accent_color", data.accent_color || "#2196F3");
  formData.append("icon", JSON.stringify(data.icon));

  if (data.order !== undefined) {
    formData.append("order", String(data.order));
  }

  if (data.iconFile) {
    formData.append("iconFile", data.iconFile);
  }

  const response = await axiosPrivate.post("/api/roadmap/node", formData);

  return response.data;
};
