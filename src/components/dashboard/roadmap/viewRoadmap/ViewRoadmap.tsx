import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Pencil,
  Network,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  CalendarDays,
  ListTodo,
  Layers,
  Flag,
  ExternalLink,
  FileText,
  Lock,
} from "lucide-react";
import { axiosPrivate } from "../../../../api/axios"; // adjust path
import { DEFAULT_ACCENT, iconOptions } from "./../roadmap.constants"; // adjust path
import { getRemainingTime, withAlpha } from "./../roadmap.utils"; // adjust path
import type {
  GetRoadmapResponseI,
  RoadmapNodeI,
  RoadmapResponseI,
} from "./../roadmap.types"; // adjust path
import Button from "../../../shared/Button";

type RoadmapTab = "Roadmap" | "Resources" | "Notes";
type NodeStatus = "Completed" | "In Progress" | "Not Started";

const tabs = [
  { name: "Roadmap" as const, icon: Network },
  { name: "Resources" as const, icon: BookOpen },
  // { name: "Notes" as const, icon: NotebookPen },
];

// ---------- helpers ----------

const getNodeProgress = (node: RoadmapNodeI) => {
  const total = node.task?.length ?? 0;
  const completed = node.task?.filter((t) => t.completed).length ?? 0;
  return {
    completed,
    total,
    percentage: total ? Math.round((completed / total) * 100) : 0,
  };
};

const getNodeStatus = (node: RoadmapNodeI): NodeStatus => {
  const { completed, total } = getNodeProgress(node);
  if (total > 0 && completed === total) return "Completed";
  if (completed > 0) return "In Progress";
  return "Not Started";
};

// A node blocks the ones after it while it still has an unfinished task.
// Nodes with no tasks have nothing to finish, so they don't block.
const hasPendingTasks = (node: RoadmapNodeI) =>
  (node.task ?? []).some((t) => !t.completed);

const getNodeIcon = (node: RoadmapNodeI) =>
  iconOptions.find((item) => item.name === node.icon?.value)?.icon || Layers;

const formatExpected = (
  expected?: { value: number | null; unit: string | null } | null,
) => {
  if (!expected?.value || !expected.unit) return null;
  const unit =
    expected.value === 1 ? expected.unit.replace(/s$/, "") : expected.unit;
  return `${expected.value} ${unit}`;
};

const formatDate = (date?: string) =>
  date
    ? new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "-";

// ---------- component ----------

const ViewRoadmap = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [roadmap, setRoadmap] = useState<RoadmapResponseI | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState<RoadmapTab>("Roadmap");
  const [expandedNode, setExpandedNode] = useState<string>("");
  const [togglingID, setTogglingID] = useState<string | null>(null);
  const [notes, setNotes] = useState("");

  // Short-lived "not allowed" message
  const [notice, setNotice] = useState("");
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showNotice = (message: string) => {
    setNotice(message);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(""), 3500);
  };

  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    },
    [],
  );

  const inProgressNodeRef = useRef<HTMLDivElement>(null);
  const mainContainerRef = useRef<HTMLDivElement>(null);

  // ---------- fetch ----------

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    const fetchRoadmap = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await axiosPrivate.get<GetRoadmapResponseI>(
          `/api/roadmap/${id}`,
        );
        if (cancelled) return;

        if (response.data.success) {
          const data = response.data.data;
          setRoadmap(data);

          // Open the node the user is currently working on
          const sorted = [...(data.nodes ?? [])].sort(
            (a, b) => a.order - b.order,
          );
          const current = sorted.find(
            (n) => getNodeStatus(n) === "In Progress",
          );
          setExpandedNode(current?._id ?? "");
        }
      } catch (err: any) {
        if (cancelled) return;
        console.error(err);
        setError(err.response?.data?.message || "Failed to load roadmap");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchRoadmap();
    return () => {
      cancelled = true;
    };
  }, [id]);

  // ---------- derived data ----------

  const milestones = useMemo(
    () => [...(roadmap?.nodes ?? [])].sort((a, b) => a.order - b.order),
    [roadmap],
  );

  const totalTasks = milestones.reduce(
    (sum, n) => sum + (n.task?.length ?? 0),
    0,
  );
  const completedTasks = milestones.reduce(
    (sum, n) => sum + (n.task?.filter((t) => t.completed).length ?? 0),
    0,
  );
  const completedMilestones = milestones.filter(
    (n) => getNodeStatus(n) === "Completed",
  ).length;
  const progress = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  const currentMilestone =
    milestones.find((n) => getNodeStatus(n) === "In Progress") ?? null;
  const nextMilestone =
    milestones.find((n) => getNodeStatus(n) === "Not Started") ?? null;

  // Resources from every node, tagged with the node they belong to
  const allResources = milestones.flatMap((node) =>
    (node.resources ?? []).map((resource) => ({
      ...resource,
      nodeTitle: node.title,
    })),
  );

  const expectedLabel = formatExpected(roadmap?.expected_completion_time);
  const remainingLabel = roadmap
    ? getRemainingTime(roadmap.createdAt, roadmap.expected_completion_time)
    : null;

  // ---------- scroll to current node ----------

  useEffect(() => {
    if (activeTab !== "Roadmap" || loading) return;

    const container = mainContainerRef.current;
    const target = inProgressNodeRef.current;
    if (!container || !target) return;

    requestAnimationFrame(() => {
      const containerRect = container.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      container.scrollTo({
        top: container.scrollTop + targetRect.top - containerRect.top - 10,
        behavior: "smooth",
      });
    });
    // Only on tab switch / first load, not on every toggle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, loading]);

  // ---------- toggle task (server-backed) ----------

  const handleToggle = async (
    nodeID: string,
    taskID: string,
    completed: boolean,
    blockedBy?: RoadmapNodeI,
  ) => {
    if (togglingID) return;

    // Marking a task done is only allowed when every earlier node is finished
    if (!completed && blockedBy) {
      showNotice(
        `Not allowed. Finish all tasks in "${blockedBy.title}" first.`,
      );
      return;
    }

    setTogglingID(taskID);
    try {
      const response = await axiosPrivate.patch(
        `/api/roadmap/${id}/node/${nodeID}/task/${taskID}`,
        { completed: !completed },
      );

      if (response.data.success) {
        const updatedTasksList = response.data.data.task;

        setRoadmap((prev) =>
          prev
            ? {
                ...prev,
                nodes: prev.nodes.map((n) =>
                  n._id === nodeID ? { ...n, task: updatedTasksList } : n,
                ),
              }
            : prev,
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setTogglingID(null);
    }
  };

  // ---------- loading / error / empty ----------

  if (loading) {
    return (
      <div className="w-full bg-[#0c0d13] h-[calc(100vh-57px)] p-6 animate-pulse">
        <div className="flex gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/6" />
          <div className="space-y-2">
            <div className="h-5 w-56 rounded bg-white/10" />
            <div className="h-3 w-80 rounded bg-white/6" />
          </div>
        </div>
        <div className="mt-8 space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-white/5" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !roadmap) {
    return (
      <div className="w-full bg-[#0c0d13] text-white h-[calc(100vh-57px)] flex items-center justify-center">
        <p className="text-sm text-gray-400">{error || "Roadmap not found"}</p>
      </div>
    );
  }

  // ---------- render ----------

  const CurrentIcon = currentMilestone ? getNodeIcon(currentMilestone) : Layers;
  const NextIcon = nextMilestone ? getNodeIcon(nextMilestone) : Layers;

  return (
    <div
      ref={mainContainerRef}
      className="w-full bg-[#0c0d13] text-white overflow-y-auto h-[calc(100vh-57px)]"
    >
      {notice && (
        <div
          role="alert"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1c1c29] border border-red-400/40 text-xs text-gray-100"
        >
          <Lock size={13} className="text-red-400 shrink-0" />
          {notice}
        </div>
      )}

      <div className="w-full max-w-400 mx-auto p-4 md:p-6">
        {/* ================= HEADER ================= */}

        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="flex gap-4 min-w-0">
            {/* Roadmap icon. The API stores an iconify-style name
                (e.g. "tabler:target"); swap in your icon renderer here. */}
            <div className="w-12 h-12 shrink-0 rounded-xl bg-[#171d2c] border border-blue-400/20 flex items-center justify-center">
              <Network size={22} className="text-blue-300" />
            </div>

            <div className="min-w-0">
              <h1 className="text-xl font-bold text-white">{roadmap.name}</h1>

              {roadmap.description && (
                <p className="text-xs text-gray-400 mt-1">
                  {roadmap.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2 mt-3">
                {expectedLabel && (
                  <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#191a24] border border-white/10 text-[10px] text-gray-300">
                    <CalendarDays size={12} />~ {expectedLabel}
                  </span>
                )}

                {remainingLabel && (
                  <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#191a24] border border-white/10 text-[10px] text-gray-300">
                    <Clock size={12} />
                    {remainingLabel}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* <button
              type="button"
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-white/15 text-xs text-gray-200 hover:bg-white/5 transition"
            >
              <Share2 size={14} />
              Share
            </button> */}

            {/* <button
              type="button"
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-linear-to-r from-violet-600 to-indigo-600 border border-violet-400/30 text-xs font-medium hover:brightness-110 transition"
              onClick={() => navigate(`/roadmap/${id}/edit`)}
            >
              <Pencil size={14} />
              Edit Roadmap
            </button> */}
            <Button
              type="gradient"
              onClick={() => navigate(`/roadmap/${id}/edit`)}
            >
              <span className="flex items-center gap-1">
                <Pencil size={14} />
                Edit Roadmap
              </span>
            </Button>

            {/* <button
              type="button"
              className="p-2 rounded-lg border border-white/10 text-gray-300 hover:bg-white/5"
            >
              <MoreHorizontal size={17} />
            </button> */}
          </div>
        </div>

        {/* ================= TABS + CONTENT ================= */}

        <div className="grid grid-cols-1 lg:grid-cols-[70%_minmax(0,1fr)] gap-5 mt-6">
          {/* LEFT SECTION */}
          <div className="min-w-0 w-full">
            <div className="flex items-center gap-2 border-b border-white/10 mb-5 overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const selected = activeTab === tab.name;

                return (
                  <button
                    key={tab.name}
                    type="button"
                    onClick={() => setActiveTab(tab.name)}
                    className={`relative flex items-center gap-2 px-4 py-3 text-xs whitespace-nowrap transition ${
                      selected ? "text-white" : "text-gray-400 hover:text-white"
                    }`}
                  >
                    <Icon size={15} />
                    {tab.name}

                    {selected && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-violet-500" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* ================= ROADMAP TAB ================= */}

            {activeTab === "Roadmap" && (
              <div className="relative pr-2">
                {/* START */}
                <div className="grid grid-cols-[40px_minmax(0,1fr)] gap-3 mb-5">
                  <div className="flex justify-center">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#171c32] border border-blue-400 text-blue-300">
                      <span className="text-xs">▶</span>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <span className="text-xs font-semibold text-blue-300">
                      Start your journey
                    </span>
                  </div>
                </div>

                {milestones.length === 0 ? (
                  <p className="text-xs text-gray-400 pl-14 pb-6">
                    No milestones yet. Add nodes from the roadmap editor.
                  </p>
                ) : (
                  <div className="relative">
                    <div className="absolute left-4.75 top-0 bottom-0 w-0.5 bg-linear-to-b from-emerald-400 via-violet-500 to-gray-600" />

                    {milestones.map((node, index) => {
                      const Icon = getNodeIcon(node);
                      const accent = node.accent_color || DEFAULT_ACCENT;
                      const status = getNodeStatus(node);
                      const { completed, total, percentage } =
                        getNodeProgress(node);

                      const isCompleted = status === "Completed";
                      const isInProgress = status === "In Progress";
                      const isCurrent = currentMilestone?._id === node._id;
                      const isExpanded = expandedNode === node._id;

                      // First earlier node that still has unfinished tasks
                      const blockedBy = milestones
                        .slice(0, index)
                        .find(hasPendingTasks);

                      const nodeExpected = formatExpected(
                        node.expected_completion_time,
                      );

                      return (
                        <div
                          key={node._id}
                          ref={isCurrent ? inProgressNodeRef : null}
                          className="relative grid grid-cols-[40px_minmax(0,1fr)] gap-3 mb-4"
                        >
                          {/* TIMELINE MARKER */}
                          <div className="relative z-10 flex justify-center pt-4">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center border-2 text-xs font-semibold ${
                                isCompleted
                                  ? "bg-emerald-500 border-emerald-400 text-white"
                                  : isInProgress
                                    ? "bg-blue-600 border-blue-300 text-white"
                                    : "bg-[#171821] border-gray-500 text-gray-200"
                              }`}
                            >
                              {isCompleted ? (
                                <Check size={17} strokeWidth={3} />
                              ) : (
                                index + 1
                              )}
                            </div>
                          </div>

                          {/* MILESTONE CARD */}
                          <div
                            className={`min-w-0 rounded-xl border overflow-hidden transition-colors ${
                              isCompleted
                                ? "bg-emerald-500/4 border-emerald-500/40"
                                : isInProgress
                                  ? "bg-blue-500/6 border-blue-500"
                                  : "bg-[#14151e] border-white/15 hover:border-white/30"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedNode(isExpanded ? "" : node._id)
                              }
                              className="w-full text-left p-3 md:p-4 flex items-center gap-3"
                            >
                              {/* Icon, tinted with the node's accent color */}
                              <div
                                className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center border border-white/10"
                                style={{
                                  backgroundColor: withAlpha(accent, 0.15),
                                  color: accent,
                                }}
                              >
                                <Icon size={21} />
                              </div>

                              <div className="flex-1 min-w-0">
                                <h3 className="text-xs md:text-sm font-semibold text-white">
                                  {node.title}
                                </h3>

                                {node.description && (
                                  <p className="text-[10px] md:text-xs text-gray-400 mt-1">
                                    {node.description}
                                  </p>
                                )}

                                <div className="flex flex-wrap items-center gap-3 mt-2 text-[10px] text-gray-400">
                                  <span className="flex items-center gap-1">
                                    <ListTodo size={12} />
                                    {total} {total === 1 ? "task" : "tasks"}
                                  </span>

                                  {nodeExpected && (
                                    <span className="flex items-center gap-1">
                                      <Clock size={12} />~ {nodeExpected}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="hidden sm:flex shrink-0">
                                <span
                                  className={`px-2.5 py-1 rounded-lg text-[10px] font-medium whitespace-nowrap ${
                                    isCompleted
                                      ? "text-emerald-400 bg-emerald-500/10"
                                      : isInProgress
                                        ? "text-blue-400 bg-blue-500/10"
                                        : "text-gray-400 bg-white/5 border border-white/10"
                                  }`}
                                >
                                  {isCompleted
                                    ? "✓ Completed"
                                    : isInProgress
                                      ? "◉ In Progress"
                                      : "○ Not Started"}
                                </span>
                              </div>

                              <ChevronDown
                                size={16}
                                className={`shrink-0 text-gray-400 transition-transform ${
                                  isExpanded ? "rotate-180" : ""
                                }`}
                              />
                            </button>

                            {/* EXPANDED TASKS */}
                            {isExpanded && (
                              <div className="border-t border-white/10 px-4 py-3">
                                <div className="flex items-center justify-between mb-3">
                                  <span className="text-[10px] text-gray-400">
                                    Milestone Tasks
                                  </span>

                                  <span className="text-[10px] text-gray-300">
                                    {completed}/{total} completed
                                  </span>
                                </div>

                                {blockedBy && (
                                  <div className="flex items-center gap-2 mb-3 px-2.5 py-2 rounded-lg bg-white/5 border border-white/10 text-[10px] text-gray-300">
                                    <Lock size={12} className="shrink-0" />
                                    Locked until every task in "
                                    {blockedBy.title}" is done.
                                  </div>
                                )}

                                {total === 0 ? (
                                  <p className="text-[11px] text-gray-500">
                                    No tasks added to this milestone yet.
                                  </p>
                                ) : (
                                  <div className="space-y-2.5">
                                    {node.task.map((task) => (
                                      <label
                                        key={task._id}
                                        title={
                                          !task.completed && blockedBy
                                            ? `Finish "${blockedBy.title}" first`
                                            : undefined
                                        }
                                        className={`flex items-center gap-2.5 group ${
                                          !task.completed && blockedBy
                                            ? "cursor-not-allowed opacity-60"
                                            : "cursor-pointer"
                                        }`}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={task.completed}
                                          disabled={togglingID === task._id}
                                          onChange={() =>
                                            handleToggle(
                                              node._id,
                                              task._id,
                                              task.completed,
                                              blockedBy,
                                            )
                                          }
                                          className={`w-3.5 h-3.5 rounded accent-violet-500 disabled:opacity-50 ${
                                            !task.completed && blockedBy
                                              ? "cursor-not-allowed"
                                              : "cursor-pointer"
                                          }`}
                                        />

                                        <span
                                          className={`text-[10px] md:text-xs transition ${
                                            task.completed
                                              ? "text-gray-500 line-through"
                                              : "text-gray-200 group-hover:text-white"
                                          }`}
                                        >
                                          {task.task_name}
                                        </span>
                                      </label>
                                    ))}
                                  </div>
                                )}

                                <div className="mt-4 pt-3 border-t border-white/10">
                                  <div className="flex justify-between text-[10px] text-gray-400 mb-2">
                                    <span>Progress</span>
                                    <span>{percentage}%</span>
                                  </div>

                                  <div className="h-1.5 rounded-full bg-[#343543] overflow-hidden">
                                    <div
                                      className="h-full rounded-full transition-all duration-300"
                                      style={{
                                        width: `${percentage}%`,
                                        backgroundColor: accent,
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* FINISH */}
                <div className="grid grid-cols-[40px_minmax(0,1fr)] gap-3 mt-5">
                  <div className="flex justify-center">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#21182d] border border-violet-400 text-violet-300">
                      <Flag size={14} />
                    </div>
                  </div>

                  <div className="flex items-center">
                    <span className="text-xs font-semibold text-violet-300">
                      Finish
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* ================= RESOURCES TAB ================= */}

            {activeTab === "Resources" && (
              <div className="space-y-3">
                <div className="mb-4">
                  <h2 className="text-base font-semibold">
                    Learning Resources
                  </h2>
                  <p className="text-xs text-gray-400 mt-1">
                    Useful links and references from every milestone.
                  </p>
                </div>

                {allResources.length === 0 ? (
                  <p className="text-xs text-gray-500">
                    No resources added yet.
                  </p>
                ) : (
                  allResources.map((resource) => (
                    <a
                      key={resource._id}
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-4 rounded-xl bg-[#14151e] border border-white/10 hover:border-violet-400/40 transition"
                    >
                      <div className="w-10 h-10 shrink-0 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-400">
                        <FileText size={19} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {resource.link_title}
                        </p>
                        <p className="text-[11px] text-gray-500 truncate mt-1">
                          {resource.url}
                        </p>
                        <p className="text-[10px] text-gray-500 mt-1">
                          From {resource.nodeTitle}
                        </p>
                      </div>

                      <ExternalLink size={15} className="text-gray-400" />
                    </a>
                  ))
                )}
              </div>
            )}

            {/* ================= NOTES TAB ================= */}

            {activeTab === "Notes" && (
              <div className="space-y-3">
                <div>
                  <h2 className="text-base font-semibold">Roadmap Notes</h2>
                  <p className="text-xs text-gray-400 mt-1">
                    Keep track of your learning progress and important points.
                  </p>
                </div>

                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Write your notes here..."
                  rows={12}
                  className="w-full resize-y rounded-xl bg-[#14151e] border border-white/10 focus:border-violet-400/50 outline-none p-4 text-sm text-gray-200 placeholder:text-gray-500"
                />

                <p className="text-[10px] text-gray-500">
                  {notes.length} characters
                </p>
              </div>
            )}
          </div>

          {/* ================= RIGHT SIDEBAR ================= */}

          <aside className="w-full min-w-0 space-y-3">
            {/* Progress */}
            <div className="p-4 rounded-xl bg-[#14151e] border border-white/10">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold">Progress</h3>
                <span className="text-lg font-bold">{progress}%</span>
              </div>

              <div className="h-2.5 rounded-full bg-[#343543] overflow-hidden mt-3">
                <div
                  className="h-full rounded-full bg-linear-to-r from-blue-500 to-purple-500 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <p className="text-[10px] text-gray-400 mt-3">
                {completedTasks} of {totalTasks} tasks completed
              </p>
            </div>

            {/* Overview */}
            <div className="p-4 rounded-xl bg-[#14151e] border border-white/10">
              <h3 className="text-xs font-semibold mb-4">Roadmap Overview</h3>

              <div className="space-y-3 text-[11px] text-gray-300">
                <div className="flex items-center gap-2.5">
                  <Layers size={14} className="text-gray-400" />
                  {milestones.length}{" "}
                  {milestones.length === 1 ? "Milestone" : "Milestones"}
                </div>

                <div className="flex items-center gap-2.5">
                  <ListTodo size={14} className="text-gray-400" />
                  {totalTasks} {totalTasks === 1 ? "Task" : "Tasks"}
                </div>

                {expectedLabel && (
                  <div className="flex items-center gap-2.5">
                    <Clock size={14} className="text-gray-400" />~{" "}
                    {expectedLabel}
                  </div>
                )}

                <div className="flex items-center gap-2.5">
                  <CalendarDays size={14} className="text-gray-400" />
                  Last updated: {formatDate(roadmap.updatedAt)}
                </div>
              </div>
            </div>

            {/* Current milestone */}
            <div className="p-4 rounded-xl bg-[#14151e] border border-white/10">
              <h3 className="text-xs font-semibold mb-4">Current Milestone</h3>

              {currentMilestone ? (
                <>
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-9 h-9 rounded-lg border border-white/10 flex items-center justify-center"
                      style={{
                        backgroundColor: withAlpha(
                          currentMilestone.accent_color || DEFAULT_ACCENT,
                          0.15,
                        ),
                        color: currentMilestone.accent_color || DEFAULT_ACCENT,
                      }}
                    >
                      <CurrentIcon size={18} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold">
                        {currentMilestone.title}
                      </p>
                      <p className="text-[10px] text-blue-400 mt-1">
                        In Progress
                      </p>
                    </div>
                  </div>

                  <div className="h-2 rounded-full bg-[#343543] overflow-hidden mt-4">
                    <div
                      className="h-full rounded-full bg-linear-to-r from-blue-500 to-purple-500 transition-all duration-300"
                      style={{
                        width: `${getNodeProgress(currentMilestone).percentage}%`,
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-gray-400 mt-2">
                    <span>
                      {getNodeProgress(currentMilestone).completed} of{" "}
                      {getNodeProgress(currentMilestone).total} tasks completed
                    </span>
                    <span>{getNodeProgress(currentMilestone).percentage}%</span>
                  </div>
                </>
              ) : (
                <p className="text-xs text-gray-400">No active milestone.</p>
              )}
            </div>

            {/* Next up */}
            <div className="p-4 rounded-xl bg-[#14151e] border border-white/10">
              <h3 className="text-xs font-semibold mb-4">Next Up</h3>

              {nextMilestone ? (
                <button
                  type="button"
                  onClick={() => setExpandedNode(nextMilestone._id)}
                  className="w-full flex items-center gap-3 text-left"
                >
                  <div
                    className="w-9 h-9 rounded-lg border border-white/10 flex items-center justify-center"
                    style={{
                      backgroundColor: withAlpha(
                        nextMilestone.accent_color || DEFAULT_ACCENT,
                        0.15,
                      ),
                      color: nextMilestone.accent_color || DEFAULT_ACCENT,
                    }}
                  >
                    <NextIcon size={18} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold">
                      {nextMilestone.title}
                    </p>
                    <p className="text-[10px] text-gray-400 mt-1">
                      {nextMilestone.task?.length ?? 0} tasks
                      {formatExpected(nextMilestone.expected_completion_time) &&
                        ` · ~ ${formatExpected(nextMilestone.expected_completion_time)}`}
                    </p>
                  </div>

                  <ChevronRight size={16} className="text-gray-400" />
                </button>
              ) : (
                <p className="text-xs text-gray-400">
                  {milestones.length === 0
                    ? "No milestones yet."
                    : "No upcoming milestones."}
                </p>
              )}
            </div>

            {/* Completion summary */}
            <div className="p-4 rounded-xl bg-linear-to-br from-violet-500/10 to-indigo-500/3 border border-violet-400/20">
              <h3 className="text-xs font-semibold">Milestones Completed</h3>

              <p className="text-2xl font-bold mt-2">
                {completedMilestones}
                <span className="text-sm text-gray-400 font-normal">
                  {" "}
                  / {milestones.length}
                </span>
              </p>

              <p className="text-[10px] text-gray-400 mt-1">
                Keep going! You're making progress.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default ViewRoadmap;
