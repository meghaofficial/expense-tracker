import {
  Menu,
  MoreVertical,
  PanelLeftClose,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import ViewRoadmap from "./viewRoadmap/ViewRoadmap";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import CreateRoadmap from "./createRoadmap/CreateRoadmap";
import EditRoadmap from "./editRoadmap/EditRoadmap";
import { axiosPrivate } from "../../../api/axios";
import { Icon } from "@iconify/react";
import type { RoadmapI } from "./roadmap.types";
import { getRemainingTime } from "./roadmap.utils";

const RoadmapMainComponent = () => {
  const [activeRoadmap, setActiveRoadmap] = useState("");
  const [showComp, setShowComp] = useState("CREATE");
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [roadmapList, setRoadmapList] = useState<RoadmapI[]>([]);
  const [loading, setLoading] = useState(false);
  const [deletingID, setDeletingID] = useState<string>("");
  const [showAddRoadmapBtn, setShowAddRoadmapBtn] = useState(false);

  useEffect(() => {
    if (params?.id) {
      setActiveRoadmap(params?.id);
      if (location.pathname.includes(`roadmap/${params?.id}/edit`)) {
        setShowComp("EDIT");
        return;
      }
      setShowComp("VIEW");
      return;
    }
    setShowComp("CREATE");
    return;
  }, [params, location.pathname]);

  useEffect(() => {
    const handleClickOutside = () => {
      setOpenMenuId(null);
    };

    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  const getRoadmaps = async () => {
    setLoading(true);
    try {
      const response = await axiosPrivate.get("/api/roadmap");
      if (response.data.success) {
        setRoadmapList(response.data.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    const shouldDelete = confirm(
      `Are you sure you want to delete this roapmap ${name}`,
    );
    if (!shouldDelete) return;
    setDeletingID(id);
    try {
      const response = await axiosPrivate.delete(`/api/roadmap/${id}`);

      setOpenMenuId(null);

      if (response.data.success) {
        navigate("/roadmap");
        await getRoadmaps();
      }
    } catch (error) {
      console.error("Delete roadmap error:", error);
    } finally {
      setDeletingID("");
    }
  };

  useEffect(() => {
    getRoadmaps();
  }, []);

  useEffect(() => {
    if (location.pathname === "/roadmap") {
      setShowAddRoadmapBtn(false);
    } else {
      setShowAddRoadmapBtn(true);
    }
  }, [location.pathname]);

  return (
    <div className="w-full flex relative overflow-hidden">
      {/* LEFT SIDEBAR */}
      <div
        style={{
          width: isSidebarOpen ? "280px" : "0px",
        }}
        className="relative shrink-0 h-[calc(100vh-56px)] transition-[width] duration-300 ease-in-out"
      >
        {/* SIDEBAR CONTENT */}
        <div
          className={`absolute top-0 left-0 h-full w-70 flex flex-col bg-[#101015] border-r border-white/10 overflow-hidden transition-all duration-300 ease-in-out ${
            isSidebarOpen
              ? "translate-x-0 opacity-100"
              : "-translate-x-full opacity-0 pointer-events-none"
          }`}
        >
          {/* HEADER */}
          <div className="flex items-center justify-between px-4 py-3 pt-3.5 h-14 shrink-0 border-b border-white/10">
            <div className="flex items-center gap-3">
              {/* CLOSE SIDEBAR */}
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                <PanelLeftClose size={19} />
              </button>

              <h2 className="text-sm font-semibold text-white">My Roadmaps</h2>
            </div>

            <span className="text-[11px] text-gray-500">
              {roadmapList.length} roadmaps
            </span>
          </div>

          {/* ROADMAP LIST */}
          <div className="flex-1 min-h-0 flex flex-col overflow-y-auto">
            {loading ? (
              <>
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="bg-white/2 animate-pulse h-14 border-b border-white/10"
                  ></div>
                ))}
              </>
            ) : (
              <>
                {roadmapList.map((roadmap: any) => (
                  <div
                    onClick={() => navigate(`/roadmap/${roadmap._id}`)}
                    key={roadmap._id}
                    className={`group flex items-center gap-3 py-2.5 px-2 ps-4 relative border-b border-white/10 ${
                      roadmap._id === activeRoadmap ? "bg-white/4" : ""
                    } hover:bg-white/3 transition-all cursor-pointer`}
                  >
                    {deletingID === roadmap._id && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute inset-0 z-10 bg-black/70 cursor-not-allowed"
                      />
                    )}
                    {/* ROADMAP ICON */}
                    <div
                      className={`w-7 h-7 shrink-0 rounded-lg ${
                        roadmap._id === activeRoadmap
                          ? "border-violet-500 bg-violet-500/10"
                          : "border-violet-400/10 bg-violet-500/15"
                      } border flex items-center justify-center overflow-hidden`}
                    >
                      {roadmap.icon.icon_type === "url" ||
                      roadmap.icon.icon_type === "upload" ? (
                        <img
                          src={roadmap.icon.value}
                          className="object-contain"
                        />
                      ) : (
                        <Icon
                          icon={roadmap.icon.value}
                          width={24}
                          height={24}
                        />
                      )}
                    </div>

                    {/* ROADMAP DETAILS */}
                    <div className="flex-1 min-w-0">
                      <h3
                        className={`text-[11px] font-semibold ${
                          roadmap._id === activeRoadmap
                            ? "text-violet-300"
                            : "text-gray-100"
                        } truncate`}
                      >
                        {roadmap.name}
                      </h3>

                      <p
                        className={`text-[10px] ${roadmap.nodes_count === 0 ? "text-gray-500" : "text-violet-200"} mt-px`}
                      >
                        {roadmap.nodes_count === 0
                          ? "Empty"
                          : `${roadmap.nodes_count === 1 ? `${roadmap.nodes_count} Topic` : `${roadmap.nodes_count} Topics`}`}
                      </p>

                      <p
                        className="text-[8px] text-gray-500"
                        title={
                          getRemainingTime(
                            roadmap.createdAt,
                            roadmap.expected_completion_time,
                          ) ?? "No deadline"
                        }
                      >
                        {getRemainingTime(
                          roadmap.createdAt,
                          roadmap.expected_completion_time,
                        ) ?? "No deadline"}
                      </p>
                    </div>

                    {/* MORE OPTIONS */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(
                            openMenuId === roadmap._id ? null : roadmap._id,
                          );
                        }}
                        className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-all"
                      >
                        <MoreVertical size={18} />
                      </button>

                      {/* DROPDOWN MENU */}
                      {openMenuId === roadmap._id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-0 top-full mt-1 w-36 bg-[#1b1c27] border border-white/10 rounded-lg shadow-xl z-50 py-1"
                        >
                          <button
                            onClick={() => {
                              setOpenMenuId(null);
                              navigate(`/roadmap/${roadmap._id}/edit`);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-200 hover:bg-white/10 transition-colors"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            onClick={async () => {
                              await handleDelete(roadmap._id, roadmap.name);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 transition-colors"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>

          {/* CREATE ROADMAP BUTTON */}
          {showAddRoadmapBtn && (
            <div className="p-3 shrink-0 border-t border-white/10">
              <button
                onClick={() => {
                  setActiveRoadmap("");
                  navigate("/roadmap");
                }}
                className="flex items-center cursor-pointer w-full justify-center gap-2 px-5 py-2 rounded-xl text-sm font-medium text-white bg-linear-to-b from-[#29243e] to-[#171525] border border-violet-400/80 transition-all duration-200"
              >
                <Plus size={15} />
                <span className="text-[13px]">Create Roadmap</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* HAMBURGER BUTTON */}
      {!isSidebarOpen && (
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="absolute top-3 left-3 z-60 w-9 h-9 flex items-center justify-center rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <Menu size={21} />
        </button>
      )}

      {/* RIGHT CONTENT */}
      <div className="flex-1 min-w-0 transition-all duration-300">
        {showComp === "VIEW" && <ViewRoadmap />}
        {showComp === "CREATE" && (
          <CreateRoadmap
            isSidebarOpen={isSidebarOpen}
            getRoadmaps={getRoadmaps}
          />
        )}
        {showComp === "EDIT" && (
          <EditRoadmap
            isSidebarOpen={isSidebarOpen}
            setRoadmapList={setRoadmapList}
          />
        )}
      </div>
    </div>
  );
};

export default RoadmapMainComponent;
