import { useState, type Dispatch, type SetStateAction } from "react";
import { ExternalLink, FileText, Plus, Trash2 } from "lucide-react";
import { useParams } from "react-router-dom";
import { inputClasses } from "./../../roadmap.constants";
import type {
  RoadmapNodeI,
  RoadmapResponseI,
  RoadmapResource,
} from "./../../roadmap.types";
import { axiosPrivate } from "../../../../../api/axios";
import CircleLoader from "../../../../loaders/CircleLoader";

const generateResourceName = (url: string) => {
  try {
    const parsedUrl = new URL(url);

    // Last meaningful URL segment, or the hostname if there is no path
    const path = parsedUrl.pathname.split("/").filter(Boolean).pop();

    let name = path
      ? decodeURIComponent(path)
      : parsedUrl.hostname.replace(/^www\./, "").split(".")[0];

    // Remove file extension
    name = name.replace(/\.[^/.]+$/, "");

    // Slug -> readable title
    return name
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  } catch {
    return "";
  }
};

const ResourcesTab = ({
  activeNode,
  onChange,
  setRoadmapData,
}: {
  activeNode: RoadmapNodeI;
  onChange: (patch: Partial<RoadmapNodeI>) => void;
  setRoadmapData: Dispatch<SetStateAction<RoadmapResponseI | null>>;
}) => {
  const { id } = useParams();
  const [newResource, setNewResource] = useState({ link_title: "", url: "" });
  const [adding, setAdding] = useState(false);
  const [deletingID, setDeletingID] = useState<string | null>(null);

  // Derived from activeNode: no local copy to go stale
  const resources = activeNode.resources ?? [];
  const canAdd =
    newResource.link_title.trim() !== "" && newResource.url.trim() !== "";

  // One place to push server results into activeNode and the node list
  const syncResources = (updated: RoadmapResource[]) => {
    onChange({ resources: updated });
    setRoadmapData((prev) =>
      prev
        ? {
            ...prev,
            nodes: prev.nodes.map((n) =>
              n._id === activeNode._id ? { ...n, resources: updated } : n,
            ),
          }
        : prev,
    );
  };

  const handleUrlChange = (url: string) => {
    setNewResource({
      url,
      link_title: url.trim() ? generateResourceName(url.trim()) : "",
    });
  };

  const handleAddResource = async () => {
    if (!canAdd || adding) return;

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(newResource.url.trim());
    } catch {
      return; // invalid URL
    }
    if (!["http:", "https:"].includes(parsedUrl.protocol)) return;

    setAdding(true);
    try {
      const response = await axiosPrivate.post(
        `/api/roadmap/${id}/node/${activeNode._id}/resource`,
        {
          link_title: newResource.link_title.trim(),
          url: parsedUrl.href,
        },
      );

      if (response.data.success) {
        syncResources(response.data.data.node.resources);
        setNewResource({ link_title: "", url: "" });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteResource = async (
    resourceID: string,
    link_title: string,
  ) => {
    if (!confirm(`Are you sure you want to delete "${link_title}"?`)) return;

    setDeletingID(resourceID);
    try {
      const response = await axiosPrivate.delete(
        `/api/roadmap/${id}/node/${activeNode._id}/resource/${resourceID}`,
      );

      if (response.data.success) {
        syncResources(response.data.data.resources);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setDeletingID(null);
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold">Learning Resources</h3>
        <p className="text-[11px] text-gray-400 mt-1">
          Useful links and references for this milestone.
        </p>
      </div>

      {/* Add (above the list) */}
      <div className="p-3 rounded-lg bg-[#191a24] border border-white/10 space-y-3">
        <p className="text-xs font-medium text-gray-300">Add New Resource</p>

        <div>
          <label className="text-[11px] text-gray-400 mb-1.5 block">
            Paste Resource URL
          </label>
          <input
            type="url"
            value={newResource.url}
            onChange={(e) => handleUrlChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddResource();
            }}
            placeholder="https://example.com/learn"
            className={inputClasses}
          />
        </div>

        <div>
          <label className="text-[11px] text-gray-400 mb-1.5 block">
            Resource Name
          </label>
          <input
            type="text"
            value={newResource.link_title}
            onChange={(e) =>
              setNewResource((prev) => ({
                ...prev,
                link_title: e.target.value,
              }))
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddResource();
            }}
            placeholder="Resource name"
            className={inputClasses}
          />
          <p className="text-[10px] text-gray-500 mt-1">
            Automatically generated from URL. You can edit it.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddResource}
          disabled={!canAdd || adding}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-dashed border-violet-400/40 text-xs text-violet-300 hover:bg-violet-500/10 disabled:opacity-40 transition"
        >
          {adding ? (
            <CircleLoader />
          ) : (
            <>
              <Plus size={14} />
              Add Resource
            </>
          )}
        </button>
      </div>

      {/* List */}
      {resources.map((resource) => (
        <div
          key={resource._id}
          className="flex items-center gap-3 p-2.5 rounded-lg bg-[#191a24] border border-white/10 group"
        >
          <FileText size={17} className="text-violet-400 shrink-0" />

          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-200 truncate">
              {resource.link_title}
            </p>
            <p className="text-[10px] text-gray-500 truncate mt-1">
              {resource.url}
            </p>
          </div>

          <a
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            title="Open resource"
            className="text-gray-500 hover:text-violet-400 transition"
          >
            <ExternalLink size={15} />
          </a>

          <button
            type="button"
            disabled={deletingID === resource._id}
            onClick={() =>
              handleDeleteResource(resource._id, resource.link_title)
            }
            className="text-gray-500 hover:text-red-400 transition disabled:opacity-40"
          >
            {deletingID === resource._id ? (
              <CircleLoader />
            ) : (
              <Trash2 size={14} />
            )}
          </button>
        </div>
      ))}
    </div>
  );
};

export default ResourcesTab;
