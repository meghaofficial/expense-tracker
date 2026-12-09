import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronUp, Info } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Theme: matches the roadmap sidebar (dark #101015, white/10 borders, */
/* violet accents)                                                     */
/* ------------------------------------------------------------------ */

const T = {
  bg: "bg-[#0A0A0F]",
  card: "bg-[#101015]",
  muted: "bg-[#14141b]",
  border: "border-white/10",
  borderSoft: "border-white/[0.07]",
  text: "text-white",
  textMuted: "text-gray-400",
  primaryBg:
    "bg-linear-to-b from-[#29243e] to-[#171525] border border-violet-400/80",
  primaryText: "text-white",
  primaryRing: "focus:border-violet-400/80",
};

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type TimelineMode = "month" | "week";

interface Target {
  id: string;
  name: string;
  color: string;
}

interface Activity {
  title: string;
  color: string;
}

interface Period {
  key: string;
  label: string;
  subLabel: string;
  fullLabel: string;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const COLORS = [
  { name: "Blue", value: "#3B82F6" },
  { name: "Purple", value: "#A855F7" },
  { name: "Green", value: "#10B981" },
  { name: "Orange", value: "#F59E0B" },
  { name: "Pink", value: "#EC4899" },
  { name: "Cyan", value: "#06B6D4" },
  { name: "Red", value: "#EF4444" },
];

const uid = (): string => Math.random().toString(36).slice(2, 10);
const pad = (n: number): string => String(n).padStart(2, "0");

const toMonthValue = (d: Date): string =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;

const getMonthDate = (value: string): Date => {
  const [year, month] = value.split("-").map(Number);
  return new Date(year, month - 1, 1);
};

const addMonths = (d: Date, n: number): Date =>
  new Date(d.getFullYear(), d.getMonth() + n, 1);

const getISOWeek = (date: Date): number => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  const yearStart = new Date(d.getFullYear(), 0, 1);
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
};

const getWeekValue = (date: Date): string =>
  `${date.getFullYear()}-W${pad(getISOWeek(date))}`;

const parseWeekValue = (value: string): Date => {
  const [year, week] = value.split("-W").map(Number);
  const monday = new Date(year, 0, 4);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  monday.setDate(monday.getDate() + (week - 1) * 7);
  return monday;
};

const getPeriods = (
  mode: TimelineMode,
  start: string,
  end: string,
): Period[] => {
  if (!start || !end) return [];

  if (mode === "month") {
    const from = getMonthDate(start);
    const to = getMonthDate(end);
    if (from > to) return [];

    const periods: Period[] = [];
    let current = from;
    while (current <= to && periods.length < 120) {
      periods.push({
        key: toMonthValue(current),
        label: current.toLocaleDateString("en-US", { month: "short" }),
        subLabel: String(current.getFullYear()),
        fullLabel: current.toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        }),
      });
      current = addMonths(current, 1);
    }
    return periods;
  }

  const from = parseWeekValue(start);
  const to = parseWeekValue(end);
  if (from > to) return [];

  const periods: Period[] = [];
  const current = new Date(from);
  while (current <= to && periods.length < 260) {
    const weekEnd = new Date(current);
    weekEnd.setDate(weekEnd.getDate() + 6);

    periods.push({
      key: getWeekValue(current),
      label: `Week ${getISOWeek(current)}`,
      subLabel: current.toLocaleDateString("en-US", { month: "short" }),
      fullLabel: `${current.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
      })} – ${weekEnd.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })}`,
    });
    current.setDate(current.getDate() + 7);
  }
  return periods;
};

// const DAY = 86400000;

// const formatRemaining = (from: Date, to: Date): string => {
//   let months =
//     (to.getFullYear() - from.getFullYear()) * 12 +
//     (to.getMonth() - from.getMonth());
//   let anchor = new Date(
//     from.getFullYear(),
//     from.getMonth() + months,
//     from.getDate(),
//   );
//   if (anchor > to) {
//     months -= 1;
//     anchor = new Date(
//       from.getFullYear(),
//       from.getMonth() + months,
//       from.getDate(),
//     );
//   }
//   const days = Math.round((to.getTime() - anchor.getTime()) / DAY);

//   const parts: string[] = [];
//   if (months > 0) parts.push(`${months} month${months === 1 ? "" : "s"}`);
//   if (days > 0 || parts.length === 0)
//     parts.push(`${days} day${days === 1 ? "" : "s"}`);
//   return parts.join(", ");
// };

// const formatDate = (d: Date): string =>
//   d.toLocaleDateString("en-US", {
//     day: "numeric",
//     month: "short",
//     year: "numeric",
//   });

const INITIAL_TARGETS: Target[] = [
  { id: "dsa", name: "DSA", color: "#3B82F6" },
  { id: "system", name: "System Design", color: "#A855F7" },
  { id: "skills", name: "Skills", color: "#10B981" },
  { id: "projects", name: "Projects", color: "#F59E0B" },
];

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

const PlanMainComponent: React.FC = () => {
  const today = new Date();
  const currentMonth = toMonthValue(today);
  const currentWeek = getWeekValue(today);

  // Timeline configuration
  const [mode, setMode] = useState<TimelineMode>("month");
  const [startMonth, setStartMonth] = useState(currentMonth);
  const [endMonth, setEndMonth] = useState(toMonthValue(addMonths(today, 5)));
  const [startWeek, setStartWeek] = useState(currentWeek);
  const [endWeek, setEndWeek] = useState(
    getWeekValue(
      new Date(today.getFullYear(), today.getMonth(), today.getDate() + 49),
    ),
  );

  // Data
  const [targets, setTargets] = useState<Target[]>(INITIAL_TARGETS);
  const [activities, setActivities] = useState<Record<string, Activity>>({});

  // Cell UI state
  const [editingCell, setEditingCell] = useState<string | null>(null); // create popover
  const [draftTitle, setDraftTitle] = useState("");
  const [draftColor, setDraftColor] = useState(COLORS[0].value);
  const [menuCell, setMenuCell] = useState<string | null>(null); // right-click / double-click menu
  const [renamingCell, setRenamingCell] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deleteConfirmCell, setDeleteConfirmCell] = useState<string | null>(
    null,
  );

  // Target creation
  const [newTarget, setNewTarget] = useState("");
  const [showTargetForm, setShowTargetForm] = useState(false);
  const [selectedColor, setSelectedColor] = useState(COLORS[0].value);

  // Header UI
  const [controlsOpen, setControlsOpen] = useState(false);
  const [infoPinned, setInfoPinned] = useState(false);
  const [infoHover, setInfoHover] = useState(false);
  const showInfo = infoPinned || infoHover;

  const infoRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const periods = useMemo(
    () =>
      getPeriods(
        mode,
        mode === "month" ? startMonth : startWeek,
        mode === "month" ? endMonth : endWeek,
      ),
    [mode, startMonth, endMonth, startWeek, endWeek],
  );

  const cellKey = (targetId: string, periodKey: string) =>
    `${targetId}_${periodKey}`;

  const closeCreate = () => {
    setEditingCell(null);
    setDraftTitle("");
  };

  // Close create popover / context menu / info when clicking outside them
  useEffect(() => {
    if (!editingCell && !menuCell && !infoPinned) return;

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (infoPinned && infoRef.current && !infoRef.current.contains(target)) {
        setInfoPinned(false);
      }
      if (editingCell && formRef.current && !formRef.current.contains(target)) {
        closeCreate();
      }
      if (menuCell && menuRef.current && !menuRef.current.contains(target)) {
        setMenuCell(null);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [editingCell, menuCell, infoPinned]);

  // Esc closes whatever is open
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setDeleteConfirmCell(null);
      setMenuCell(null);
      setInfoPinned(false);
      closeCreate();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  const handleModeChange = (value: TimelineMode) => {
    setMode(value);
    closeCreate();
    setMenuCell(null);
    setRenamingCell(null);
  };

  /* ---------- targets ---------- */

  const handleAddTarget = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = newTarget.trim();
    if (!name) return;
    setTargets((prev) => [...prev, { id: uid(), name, color: selectedColor }]);
    setNewTarget("");
    setShowTargetForm(false);
  };

  const handleRemoveTarget = (targetId: string) => {
    setTargets((prev) => prev.filter((t) => t.id !== targetId));
    setActivities((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((k) => {
        if (k.startsWith(`${targetId}_`)) delete next[k];
      });
      return next;
    });
  };

  /* ---------- activities ---------- */

  const handleOpenEmptyCell = (key: string, defaultColor: string) => {
    setMenuCell(null);
    setRenamingCell(null);
    setEditingCell(key);
    setDraftTitle("");
    setDraftColor(defaultColor);
  };

  const handleChangeColor = (key: string, color: string) => {
    setActivities((prev) => ({ ...prev, [key]: { ...prev[key], color } }));
    setMenuCell(null);
  };

  const handleSaveActivity = (
    e: React.FormEvent<HTMLFormElement>,
    key: string,
  ) => {
    e.preventDefault();
    const title = draftTitle.trim();
    if (!title) return;
    setActivities((prev) => ({ ...prev, [key]: { title, color: draftColor } }));
    closeCreate();
  };

  const handleOpenMenu = (e: React.MouseEvent, key: string) => {
    e.preventDefault();
    e.stopPropagation();
    closeCreate();
    setRenamingCell(null);
    setMenuCell(key);
  };

  const handleStartRename = (key: string) => {
    setMenuCell(null);
    setRenamingCell(key);
    setRenameValue(activities[key]?.title ?? "");
  };

  const handleRenameSave = (key: string) => {
    const title = renameValue.trim();
    if (title) {
      setActivities((prev) => ({ ...prev, [key]: { ...prev[key], title } }));
    }
    setRenamingCell(null);
    setRenameValue("");
  };

  const handleDeleteConfirm = () => {
    if (!deleteConfirmCell) return;
    const key = deleteConfirmCell;
    setActivities((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setDeleteConfirmCell(null);
  };

  /* ---------- derived ---------- */

  const gridColumns = `112px repeat(${targets.length}, minmax(168px, 1fr))`;
  const activityCount = Object.keys(activities).length;

  // const timeLeft = useMemo(() => {
  //   if (periods.length === 0) return null;

  //   const now = new Date();
  //   const todayStart = new Date(
  //     now.getFullYear(),
  //     now.getMonth(),
  //     now.getDate(),
  //   );

  //   const start =
  //     mode === "month" ? getMonthDate(startMonth) : parseWeekValue(startWeek);
  //   const endExclusive =
  //     mode === "month"
  //       ? addMonths(getMonthDate(endMonth), 1)
  //       : new Date(parseWeekValue(endWeek).getTime() + 7 * DAY);
  //   const lastDay = new Date(endExclusive.getTime() - DAY);

  //   const total = endExclusive.getTime() - start.getTime();
  //   const elapsed = Math.min(
  //     Math.max(todayStart.getTime() - start.getTime(), 0),
  //     total,
  //   );
  //   const progress = total > 0 ? elapsed / total : 0;
  //   const daysLeft = Math.max(
  //     Math.round((endExclusive.getTime() - todayStart.getTime()) / DAY),
  //     0,
  //   );

  //   if (todayStart >= endExclusive) {
  //     return {
  //       label: "Timeline ended",
  //       value: formatDate(lastDay),
  //       sub: "Extend the range to keep planning",
  //       progress: 1,
  //     };
  //   }
  //   if (todayStart < start) {
  //     return {
  //       label: "Starts in",
  //       value: formatRemaining(todayStart, start),
  //       sub: `Runs ${formatDate(start)} – ${formatDate(lastDay)}`,
  //       progress: 0,
  //     };
  //   }
  //   return {
  //     label: "Time left",
  //     value: formatRemaining(todayStart, endExclusive),
  //     sub: `${daysLeft} day${daysLeft === 1 ? "" : "s"} · ends ${formatDate(lastDay)}`,
  //     progress,
  //   };
  // }, [periods.length, mode, startMonth, endMonth, startWeek, endWeek]);
  const inputBase = `rounded-md border ${T.border} ${T.bg} ${T.text} text-xs outline-none ${T.primaryRing}`;

  /* ---------------------------------------------------------------- */

  return (
    <div
      className={`h-[calc(100vh-56px)] overflow-hidden ${T.bg} ${T.text} p-4 md:p-5`}
    >
      <div className="mx-auto flex h-full max-w-400 flex-col">
        {/* Heading */}
        <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight">
                Planning timeline
              </h1>

              {/* Info: opens on hover, stays open when clicked */}
              <div
                ref={infoRef}
                className="relative"
                onMouseEnter={() => setInfoHover(true)}
                onMouseLeave={() => setInfoHover(false)}
              >
                <button
                  type="button"
                  onClick={() => setInfoPinned((p) => !p)}
                  aria-label="How this planning timeline works"
                  aria-expanded={showInfo}
                  className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors hover:bg-white/10 hover:text-white ${
                    showInfo ? "bg-white/10 text-white" : T.textMuted
                  }`}
                >
                  <Info size={16} />
                </button>

                {showInfo && (
                  <div className="absolute left-0 top-full z-70 pt-2">
                    <div
                      role="tooltip"
                      className={`w-90 max-w-[calc(100vw-2rem)] rounded-xl border overflow-y-auto overflow-x-hidden h-110 hide-scrollbar ${T.border} bg-[#1b1c27] p-4 text-xs leading-relaxed text-gray-300 shadow-2xl shadow-black/60`}
                    >
                      <h2 className="text-sm font-semibold text-white">
                        Do one thing at a time, then come back to it
                      </h2>

                      <p className="mt-2">
                        When you have 3, 4 or 5 big things to learn, trying them
                        all at once spreads you thin and nothing sticks. This
                        timeline lets you give each one its own time slot, so
                        you focus on one at a time and revisit it later for
                        revision.
                      </p>

                      <p className="mt-3 font-semibold text-white">
                        How to use it
                      </p>
                      <ol className="mt-1.5 list-decimal space-y-1.5 pl-4 marker:text-gray-500">
                        <li>
                          <b className="text-white">Add your targets.</b> Each
                          column is one thing you want to cover, such as DSA,
                          System Design or Projects.
                        </li>
                        <li>
                          <b className="text-white">Set your range.</b> Choose
                          monthly or weekly, then pick the start and end.
                        </li>
                        <li>
                          <b className="text-white">
                            Give each target its slot.
                          </b>{" "}
                          Click + in a cell and write what you will work on.
                          Pick a color if you want to tell things apart.
                        </li>
                        <li>
                          <b className="text-white">Plan the revision.</b> Add
                          the same target again in later periods so it comes
                          back and stays fresh.
                        </li>
                      </ol>

                      <p className={`mt-3 ${T.textMuted}`}>
                        Read across a row to see what you are focusing on in
                        that period. Read down a column to see how often a
                        target returns. Right-click or double-click a box to
                        rename, recolor or delete it.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <p className={`mt-0.5 text-xs ${T.textMuted}`}>
              Plan what you will work on each {mode}. Targets can overlap or
              repeat across periods.
            </p>
          </div>

          <div
            className={`flex items-center gap-3 rounded-lg border ${T.border} ${T.card} py-1.5 pl-3 pr-1.5`}
          >
            <div className={`flex items-center gap-4 text-xs ${T.textMuted}`}>
              <span>
                <b className={`text-sm font-semibold ${T.text}`}>
                  {targets.length}
                </b>{" "}
                targets
              </span>
              <span>
                <b className={`text-sm font-semibold ${T.text}`}>
                  {activityCount}
                </b>{" "}
                scheduled
              </span>
            </div>

            <button
              type="button"
              onClick={() => setControlsOpen((p) => !p)}
              aria-expanded={controlsOpen}
              aria-controls="timeline-controls"
              aria-label={
                controlsOpen
                  ? "Hide timeline settings"
                  : "Show timeline settings"
              }
              title={controlsOpen ? "Hide settings" : "Show settings"}
              className={`flex h-7 w-7 items-center justify-center rounded-md ${T.textMuted} transition-colors hover:bg-white/10 hover:text-white`}
            >
              <ChevronUp
                size={16}
                className={`transition-transform duration-300 ${controlsOpen ? "" : "rotate-180"}`}
              />
            </button>
          </div>
        </div>

        {/* Collapsible settings */}
        <div
          id="timeline-controls"
          aria-hidden={!controlsOpen}
          className="grid shrink-0"
          style={{
            gridTemplateRows: controlsOpen ? "1fr" : "0fr",
            opacity: controlsOpen ? 1 : 0,
            visibility: controlsOpen ? "visible" : "hidden",
            transition: `grid-template-rows 300ms ease, opacity 300ms ease, visibility 0s linear ${
              controlsOpen ? "0ms" : "300ms"
            }`,
          }}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="space-y-3 pb-4">
              <div
                className={`flex flex-wrap items-end justify-between gap-3 rounded-lg border ${T.border} ${T.card} p-3`}
              >
                <div className="flex flex-wrap items-end gap-3">
                  <div>
                    <label className={`mb-1 block text-[11px] ${T.textMuted}`}>
                      View
                    </label>
                    <div
                      className={`flex rounded-md border ${T.border} ${T.bg} p-0.5`}
                    >
                      {(["month", "week"] as const).map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => handleModeChange(item)}
                          className={`rounded px-3 py-1.5 text-xs capitalize transition ${
                            mode === item
                              ? `${T.primaryBg} ${T.primaryText} font-semibold`
                              : `${T.textMuted} hover:text-white`
                          }`}
                        >
                          {item}ly
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className={`mb-1 block text-[11px] ${T.textMuted}`}>
                      {mode === "month" ? "From month" : "From week"}
                    </label>
                    <input
                      type={mode}
                      value={mode === "month" ? startMonth : startWeek}
                      onChange={(e) =>
                        mode === "month"
                          ? setStartMonth(e.target.value)
                          : setStartWeek(e.target.value)
                      }
                      className={`${inputBase} px-2.5 py-1.5`}
                    />
                  </div>

                  <div>
                    <label className={`mb-1 block text-[11px] ${T.textMuted}`}>
                      {mode === "month" ? "Until month" : "Until week"}
                    </label>
                    <input
                      type={mode}
                      value={mode === "month" ? endMonth : endWeek}
                      min={mode === "month" ? startMonth : startWeek}
                      onChange={(e) =>
                        mode === "month"
                          ? setEndMonth(e.target.value)
                          : setEndWeek(e.target.value)
                      }
                      className={`${inputBase} px-2.5 py-1.5`}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-end gap-3">
                  {/* Time left */}
                  {/* <div
                    className={`min-w-47.5 rounded-md border ${T.border} ${T.bg} px-3 py-2`}
                  >
                    <p className={`text-[11px] ${T.textMuted}`}>
                      {timeLeft ? timeLeft.label : "Time left"}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold">
                      {timeLeft ? timeLeft.value : "Invalid range"}
                    </p>
                    {timeLeft && (
                      <>
                        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-violet-400/80 transition-all duration-300"
                            style={{
                              width: `${Math.round(timeLeft.progress * 100)}%`,
                            }}
                          />
                        </div>
                        <p className={`mt-1 text-[10px] ${T.textMuted}`}>
                          {timeLeft.sub}
                        </p>
                      </>
                    )}
                  </div> */}

                  <button
                    type="button"
                    onClick={() => setShowTargetForm((p) => !p)}
                    className={`rounded-md ${T.primaryBg} ${T.primaryText} px-3 py-1.5 text-xs font-semibold transition hover:opacity-90`}
                  >
                    + Add target
                  </button>
                </div>
              </div>

              {/* Add target form */}
              {showTargetForm && (
                <form
                  onSubmit={handleAddTarget}
                  className={`flex flex-wrap items-end gap-3 rounded-lg border ${T.border} ${T.card} p-3`}
                >
                  <div className="min-w-45 flex-1">
                    <label className={`mb-1 block text-[11px] ${T.textMuted}`}>
                      Target name
                    </label>
                    <input
                      autoFocus
                      value={newTarget}
                      onChange={(e) => setNewTarget(e.target.value)}
                      placeholder="e.g. Behavioral, Mock interviews"
                      className={`${inputBase} w-full px-2.5 py-1.5`}
                    />
                  </div>

                  <div>
                    <label className={`mb-1 block text-[11px] ${T.textMuted}`}>
                      Color
                    </label>
                    <div className="flex gap-1.5 p-0.5">
                      {COLORS.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          title={c.name}
                          aria-label={c.name}
                          onClick={() => setSelectedColor(c.value)}
                          className={`h-6 w-6 rounded-full transition ${
                            selectedColor === c.value
                              ? "ring-2 ring-white ring-offset-2 ring-offset-[#101015]"
                              : ""
                          }`}
                          style={{ backgroundColor: c.value }}
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className={`rounded-md ${T.primaryBg} ${T.primaryText} px-3 py-1.5 text-xs font-semibold hover:opacity-90`}
                  >
                    Create target
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTargetForm(false)}
                    className={`rounded-md border ${T.border} px-3 py-1.5 text-xs ${T.textMuted} hover:text-white`}
                  >
                    Cancel
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div
          className={`flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border ${T.border} ${T.card}`}
        >
          <div className={`shrink-0 border-b ${T.border} px-4 py-2.5`}>
            <p className={`text-xs ${T.textMuted}`}>
              Click <b className={T.text}>+</b> on an empty cell to schedule.
              Right-click or double-click a card for options.
            </p>
          </div>

          {/* Only this area scrolls; header row and period column stay pinned */}
          <div className="custom-timeline-scroll min-h-0 flex-1 overflow-auto">
            {periods.length > 0 ? (
              <div
                className="grid min-w-max"
                style={{ gridTemplateColumns: gridColumns }}
              >
                {/* Corner */}
                <div
                  className={`sticky left-0 top-0 z-40 flex h-12 items-center border-b border-r ${T.border} ${T.muted} px-3 text-xs font-medium ${T.textMuted}`}
                >
                  {mode === "month" ? "Month" : "Week"}
                </div>

                {/* Target headers */}
                {targets.map((target) => (
                  <div
                    key={target.id}
                    className={`sticky top-0 z-30 flex h-12 items-center justify-between border-b border-r ${T.border} ${T.muted} px-3`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: target.color }}
                      />
                      <span className="truncate text-xs font-semibold">
                        {target.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveTarget(target.id)}
                      title="Remove target"
                      aria-label={`Remove ${target.name}`}
                      className={`ml-2 rounded p-0.5 text-sm leading-none ${T.textMuted} transition hover:bg-white/10 hover:text-red-400`}
                    >
                      ×
                    </button>
                  </div>
                ))}

                {/* Rows */}
                {periods.map((period) => (
                  <React.Fragment key={period.key}>
                    <div
                      className={`sticky left-0 z-20 flex h-14 flex-col justify-center border-b border-r ${T.border} ${T.muted} px-3`}
                    >
                      <span className="text-xs font-semibold">
                        {period.label}
                      </span>
                      <span className={`mt-0.5 text-[10px] ${T.textMuted}`}>
                        {mode === "month" ? period.subLabel : period.fullLabel}
                      </span>
                    </div>

                    {targets.map((target, targetIndex) => {
                      const key = cellKey(target.id, period.key);
                      const activity = activities[key];
                      const isCreating = editingCell === key;
                      const isMenuOpen = menuCell === key;
                      const isRenaming = renamingCell === key;
                      const isLastCol = targetIndex === targets.length - 1;

                      return (
                        <div
                          key={key}
                          className={`group relative h-14 border-b border-r ${T.borderSoft} p-1.5 ${
                            isCreating || isMenuOpen ? "z-50" : ""
                          }`}
                        >
                          {/* Existing activity */}
                          {activity && (
                            <div
                              onContextMenu={(e) => handleOpenMenu(e, key)}
                              onDoubleClick={(e) => handleOpenMenu(e, key)}
                              className="flex h-full w-full select-none items-center rounded-md border px-2.5"
                              style={{
                                backgroundColor: activity.color,
                                borderColor: activity.color,
                              }}
                            >
                              {isRenaming ? (
                                <input
                                  autoFocus
                                  value={renameValue}
                                  onChange={(e) =>
                                    setRenameValue(e.target.value)
                                  }
                                  onBlur={() => handleRenameSave(key)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      e.preventDefault();
                                      handleRenameSave(key);
                                    }
                                    if (e.key === "Escape") {
                                      e.stopPropagation();
                                      setRenamingCell(null);
                                    }
                                  }}
                                  className="w-full bg-transparent text-xs font-semibold text-white outline-none"
                                />
                              ) : (
                                <span
                                  className="line-clamp-2 wrap-break-word text-xs font-semibold leading-tight text-white"
                                  title={activity.title}
                                >
                                  {activity.title}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Context menu */}
                          {activity && isMenuOpen && (
                            <div
                              ref={menuRef}
                              className={`absolute top-full z-50 mt-0.5 w-44 rounded-lg border ${T.border} bg-[#1b1c27] py-1 shadow-xl shadow-black/50 ${
                                isLastCol ? "right-1.5" : "left-1.5"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => handleStartRename(key)}
                                className="flex w-full items-center px-3 py-1.5 text-xs text-gray-200 transition-colors hover:bg-white/10"
                              >
                                Rename
                              </button>
                              <div
                                className={`my-1 border-y ${T.border} px-3 py-2`}
                              >
                                <p
                                  className={`mb-1.5 text-[10px] ${T.textMuted}`}
                                >
                                  Color
                                </p>
                                <div className="flex gap-1.5">
                                  {COLORS.map((c) => (
                                    <button
                                      key={c.value}
                                      type="button"
                                      title={c.name}
                                      aria-label={c.name}
                                      onClick={() =>
                                        handleChangeColor(key, c.value)
                                      }
                                      className={`h-4 w-4 rounded-full transition ${
                                        activity.color === c.value
                                          ? "ring-1 ring-white ring-offset-1 ring-offset-[#1b1c27]"
                                          : "hover:scale-110"
                                      }`}
                                      style={{ backgroundColor: c.value }}
                                    />
                                  ))}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setMenuCell(null);
                                  setDeleteConfirmCell(key);
                                }}
                                className="flex w-full items-center px-3 py-1.5 text-xs text-red-400 transition-colors hover:bg-red-500/10"
                              >
                                Delete
                              </button>
                            </div>
                          )}

                          {/* Create popover */}
                          {isCreating && !activity && (
                            <form
                              ref={formRef}
                              onSubmit={(e) => handleSaveActivity(e, key)}
                              className={`absolute top-1 z-50 w-58 rounded-lg border ${T.border} ${T.card} p-2.5 shadow-xl shadow-black/50 ${
                                isLastCol ? "right-1" : "left-1"
                              }`}
                            >
                              <div className="mb-2 flex items-center gap-1.5">
                                <span
                                  className="h-2 w-2 shrink-0 rounded-full"
                                  style={{ backgroundColor: target.color }}
                                />
                                <span className="truncate text-xs font-semibold">
                                  {target.name}
                                </span>
                                <span
                                  className={`truncate text-[11px] ${T.textMuted}`}
                                >
                                  · {period.label}{" "}
                                  {mode === "month" ? period.subLabel : ""}
                                </span>
                              </div>

                              <input
                                autoFocus
                                value={draftTitle}
                                onChange={(e) => setDraftTitle(e.target.value)}
                                placeholder="What will you work on?"
                                className={`${inputBase} w-full px-2.5 py-1.5 font-medium`}
                              />

                              <div className="mt-2.5">
                                <p
                                  className={`mb-1.5 text-[10px] ${T.textMuted}`}
                                >
                                  Color
                                </p>
                                <div className="flex gap-1.5 p-0.5">
                                  {COLORS.map((c) => (
                                    <button
                                      key={c.value}
                                      type="button"
                                      title={c.name}
                                      aria-label={c.name}
                                      onClick={() => setDraftColor(c.value)}
                                      className={`h-4 w-4 rounded-full transition ${
                                        draftColor === c.value
                                          ? "ring-2 ring-white ring-offset-1 ring-offset-[#101015]"
                                          : "hover:scale-110"
                                      }`}
                                      style={{ backgroundColor: c.value }}
                                    />
                                  ))}
                                </div>
                              </div>

                              <div className="mt-2.5 flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={closeCreate}
                                  className={`rounded-md px-2.5 py-1 text-[11px] ${T.textMuted} hover:text-white`}
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  disabled={!draftTitle.trim()}
                                  className="rounded-md px-3 py-1 text-[11px] font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-40"
                                  style={{ backgroundColor: draftColor }}
                                >
                                  Add
                                </button>
                              </div>
                            </form>
                          )}

                          {/* Empty cell */}
                          {!activity && !isCreating && (
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenEmptyCell(key, target.color)
                              }
                              className={`flex h-full w-full items-center justify-center rounded-md border border-dashed ${T.borderSoft} text-base ${T.textMuted} opacity-0 transition-all hover:bg-white/4 focus:opacity-100 group-hover:opacity-100`}
                              title={`Add to ${target.name} · ${period.fullLabel}`}
                              aria-label={`Add activity to ${target.name} for ${period.fullLabel}`}
                            >
                              +
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            ) : (
              <div className="flex min-h-60 flex-col items-center justify-center text-center">
                <p className="text-sm font-semibold">Invalid timeline range</p>
                <p className={`mt-1 text-xs ${T.textMuted}`}>
                  Pick an end {mode} that comes after the start.
                </p>
              </div>
            )}
          </div>

          <div
            className={`shrink-0 border-t ${T.border} ${T.muted} px-4 py-2 text-[11px] ${T.textMuted}`}
          >
            {periods.length} {mode === "month" ? "months" : "weeks"} ·{" "}
            {targets.length} targets
          </div>
        </div>
      </div>

      {/* Delete confirmation */}
      {deleteConfirmCell && activities[deleteConfirmCell] && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setDeleteConfirmCell(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-xs rounded-xl border ${T.border} ${T.card} p-4 shadow-2xl`}
          >
            <h3 className="text-sm font-semibold">Delete this activity?</h3>
            <p className={`mt-1.5 wrap-break-words text-xs ${T.textMuted}`}>
              “{activities[deleteConfirmCell].title}” will be removed from your
              timeline. This can’t be undone.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setDeleteConfirmCell(null)}
                className={`rounded-md border ${T.border} px-3 py-1.5 text-xs ${T.textMuted} hover:text-white`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .custom-timeline-scroll {
          scrollbar-width: thin;
          scrollbar-color: #41444d transparent;
        }
        .custom-timeline-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
        .custom-timeline-scroll::-webkit-scrollbar-track { background: transparent; }
        .custom-timeline-scroll::-webkit-scrollbar-thumb { background: #41444d; border-radius: 10px; }
        .custom-timeline-scroll::-webkit-scrollbar-thumb:hover { background: #666b78; }
        input[type="month"], input[type="week"] { color-scheme: dark; }
      `}</style>
    </div>
  );
};

export default PlanMainComponent;
