import { useEffect, useState } from "react";
import { blockDaysAPI, getDateLogs } from "../../../api/dashboard.api";
import CircleLoader from "../../loaders/CircleLoader";
import { useQuery } from "@tanstack/react-query";

interface HabitDaySelectorProps {
  monthDashID: string;
  activeTask: { taskID: string; taskName: string };
  totalD: number;
  firstDay: number;
  todayDate?: number;

  dateLogs: (string | Date)[];

  initialSelectionType?: "weekdays" | "dates";
  initialBlockedWeekdays?: string[];
  initialBlockedDates?: string[];

  onChange?: (selection: {
    type: "weekdays" | "dates";
    blockedWeekdays: string[];
    blockedDates: string[];
  }) => void;

  onCancel?: () => void;
}

const weekLetters = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const EMPTY_DATES: string[] = [];

const HabitDaySelector = ({
  monthDashID,
  activeTask,
  dateLogs,
  totalD,
  firstDay,
  todayDate,
  initialSelectionType = "weekdays",
  initialBlockedWeekdays = EMPTY_DATES,
  initialBlockedDates = EMPTY_DATES,
  onChange,
  onCancel,
}: HabitDaySelectorProps) => {
  const [selectionType, setSelectionType] = useState<"weekdays" | "dates">(
    initialSelectionType,
  );

  const [blockedWeekdays, setBlockedWeekdays] = useState<string[]>(
    initialBlockedWeekdays,
  );

  const [blockedDates, setBlockedDates] =
    useState<string[]>(initialBlockedDates);

  const [loading, setLoading] = useState(false);

  const [pastDates, setPastDates] = useState<number[]>([]);

  // Sync incoming configuration
  useEffect(() => {
    setBlockedWeekdays(initialBlockedWeekdays);
    setBlockedDates(initialBlockedDates);
    setSelectionType(initialSelectionType);
  }, [initialBlockedWeekdays, initialBlockedDates, initialSelectionType]);

  // Store all dates before today
  useEffect(() => {
    if (!todayDate || todayDate <= 1) {
      setPastDates([]);
      return;
    }

    setPastDates(Array.from({ length: todayDate - 1 }, (_, i) => i + 1));
  }, [todayDate]);

  const totalWeeks = Math.ceil((totalD + firstDay) / 7);

  const pastDateSet = new Set(pastDates);

  // Normalize all dates into ISO strings
  const normalizedDates = dateLogs.map((date) => {
    const parsedDate = new Date(date);

    return new Date(
      Date.UTC(
        parsedDate.getUTCFullYear(),
        parsedDate.getUTCMonth(),
        parsedDate.getUTCDate(),
      ),
    ).toISOString();
  });

  // Get ISO date corresponding to a numeric day
  const getFullDate = (day: number): string | undefined => {
    return normalizedDates.find((date) => new Date(date).getUTCDate() === day);
  };

  // Dates available for manual blocking
  const eligibleDates = normalizedDates.filter(
    (date) => !pastDateSet.has(new Date(date).getUTCDate()),
  );

  const eligibleDateSet = new Set(eligibleDates);

  const maxBlockedDates = Math.max(0, eligibleDates.length - 1);

  const getSelectedEligibleCount = (dates: string[]) =>
    dates.filter((date) => eligibleDateSet.has(date)).length;

  // Get unique selected weekdays from ISO dates
  const getSelectedWeekdays = (dates: string[]) =>
    new Set(dates.map((date) => new Date(date).getUTCDay()));

  // Toggle recurring weekday
  const toggleWeekday = (weekday: number) => {
    if (!todayDate) return;

    setBlockedWeekdays((prev) => {
      const selectedWeekdays = getSelectedWeekdays(prev);

      // Deselect: remove every date of this weekday, past ones included
      if (selectedWeekdays.has(weekday)) {
        return prev.filter((date) => new Date(date).getUTCDay() !== weekday);
      }

      if (selectedWeekdays.size >= 6) return prev;

      // Select: block only upcoming dates
      const upcoming = normalizedDates.filter((date) => {
        const d = new Date(date);
        return d.getUTCDay() === weekday && d.getUTCDate() > todayDate;
      });

      return [...new Set([...prev, ...upcoming])].sort();
    });
  };

  // Toggle individual date
  const toggleDate = (day: number) => {
    const fullDate = getFullDate(day);

    if (!fullDate || !todayDate || day <= todayDate || pastDateSet.has(day))
      return;

    setBlockedDates((prev) => {
      if (prev.includes(fullDate)) {
        return prev.filter((date) => date !== fullDate);
      }

      if (getSelectedEligibleCount(prev) >= maxBlockedDates) {
        return prev;
      }

      return [...new Set([...prev, fullDate])].sort();
    });
  };

  // Get numeric dates belonging to a calendar week
  const getWeekDates = (weekIndex: number) =>
    Array.from({ length: 7 }, (_, i) => {
      const day = weekIndex * 7 + i - firstDay + 1;
      return day >= 1 && day <= totalD ? day : null;
    }).filter((day): day is number => day !== null);

  // Get eligible ISO dates belonging to a week
  const getEligibleWeekDates = (weekIndex: number): string[] =>
    getWeekDates(weekIndex)
      .filter((day) => !pastDateSet.has(day))
      .map((day) => getFullDate(day))
      .filter((date): date is string => !!date);

  // Toggle entire week
  const toggleWeek = (weekIndex: number) => {
    if (!todayDate) return;
    const dates = getEligibleWeekDates(weekIndex).filter(
      (date) => new Date(date).getUTCDate() > todayDate,
    );

    if (!dates.length) return;

    setBlockedDates((prev) => {
      const allSelected = dates.every((date) => prev.includes(date));

      if (allSelected) {
        return prev.filter((date) => !dates.includes(date));
      }

      const newDates = new Set([...prev, ...dates]);

      if (getSelectedEligibleCount([...newDates]) > maxBlockedDates) {
        return prev;
      }

      return [...newDates].sort();
    });
  };

  // Toggle all dates belonging to a calendar weekday
  const toggleCalendarWeekday = (weekday: number) => {
    if (!todayDate) return;
    const dates = normalizedDates.filter((date) => {
      const d = new Date(date);

      return (
        d.getUTCDay() === weekday &&
        d.getUTCDate() > todayDate &&
        !pastDateSet.has(d.getUTCDate())
      );
    });

    if (!dates.length) return;

    setBlockedDates((prev) => {
      const allSelected = dates.every((date) => prev.includes(date));

      if (allSelected) {
        return prev.filter((date) => !dates.includes(date));
      }

      const newDates = new Set([...prev, ...dates]);

      if (getSelectedEligibleCount([...newDates]) > maxBlockedDates) {
        return prev;
      }

      return [...newDates].sort();
    });
  };

  // Check whether all eligible dates of a weekday are selected
  const isCalendarWeekdaySelected = (weekday: number) => {
    const dates = normalizedDates.filter(
      (date) =>
        new Date(date).getUTCDay() === weekday &&
        !pastDateSet.has(new Date(date).getUTCDate()),
    );

    return (
      dates.length > 0 && dates.every((date) => blockedDates.includes(date))
    );
  };

  // Check whether all eligible dates in a week are selected
  const isWeekSelected = (weekIndex: number) => {
    const dates = getEligibleWeekDates(weekIndex);

    return (
      dates.length > 0 && dates.every((date) => blockedDates.includes(date))
    );
  };

  const dateLogsData = useQuery({
    queryKey: ["date_logs", monthDashID],
    queryFn: () => getDateLogs(monthDashID),
    enabled: !!monthDashID,
  });

  const { refetch: refetchDateLogs } = dateLogsData;

  const handleUpdate = async () => {
    setLoading(true);

    try {
      const dates =
        selectionType === "weekdays" ? blockedWeekdays : blockedDates;

      await blockDaysAPI(monthDashID, activeTask.taskID, dates, selectionType);

      await refetchDateLogs();

      onChange?.({
        type: selectionType,
        blockedWeekdays,
        blockedDates,
      });

      handleCancel();
    } catch (error) {
      console.error("Failed to block days:", error);
    } finally {
      setLoading(false);
    }
  };

  // const handleUpdate = async () => {
  //   setLoading(true);
  //   try {
  //     const dates =
  //       selectionType === "weekdays" ? blockedWeekdays : blockedDates;

  //     await blockDaysAPI(monthDashID, activeTask.taskID, dates, selectionType);

  //     onChange?.({
  //       type: selectionType,
  //       blockedWeekdays,
  //       blockedDates,
  //     });

  //     handleCancel();
  //   } catch (error) {
  //     console.error("Failed to block days:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleCancel = () => {
    setBlockedWeekdays(initialBlockedWeekdays);
    setBlockedDates(initialBlockedDates);
    setSelectionType(initialSelectionType);
    onCancel?.();
  };

  const selectedWeekdayCount = getSelectedWeekdays(blockedWeekdays).size;

  const selectedCount =
    selectionType === "weekdays"
      ? selectedWeekdayCount
      : getSelectedEligibleCount(blockedDates);

  return (
    <div className="w-full">
      {/* Selection mode */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <button
          type="button"
          onClick={() => setSelectionType("weekdays")}
          className={`
            flex items-center justify-center gap-2
            rounded-lg border px-3 py-2.5
            text-xs font-medium transition-colors duration-200
            ${
              selectionType === "weekdays"
                ? "border-violet-400/50 bg-violet-500/15 text-violet-300"
                : "border-white/8 bg-white/2 text-slate-400 hover:bg-white/5"
            }
          `}
        >
          <span className="text-sm">↻</span>
          Weekdays
        </button>

        <button
          type="button"
          onClick={() => setSelectionType("dates")}
          className={`
            flex items-center justify-center gap-2
            rounded-lg border px-3 py-2.5
            text-xs font-medium transition-colors duration-200
            ${
              selectionType === "dates"
                ? "border-violet-400/50 bg-violet-500/15 text-violet-300"
                : "border-white/8 bg-white/2 text-slate-400 hover:bg-white/5"
            }
          `}
        >
          <span className="text-sm">▦</span>
          Specific dates
        </button>
      </div>

      {/* Weekdays selection */}
      {selectionType === "weekdays" && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-[11px] font-medium text-slate-300">
                Select weekdays
              </p>
              <p className="text-[9px] text-slate-500 mt-0.5">
                Block across every week of the month
              </p>
            </div>

            <span className="text-[10px] text-slate-500 shrink-0">
              {selectedCount} selected
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {weekLetters.map((day, index) => {
              const selectedWeekdays = getSelectedWeekdays(blockedWeekdays);

              const isSelected = selectedWeekdays.has(index);

              const isLastAvailable = !isSelected && selectedWeekdays.size >= 6;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleWeekday(index)}
                  disabled={isLastAvailable}
                  aria-pressed={isSelected}
                  className={`
                    py-3 rounded-lg border
                    text-[10px] font-semibold
                    transition-colors duration-200
                    ${
                      isSelected
                        ? "border-white/8 bg-white/8 text-slate-500 opacity-60"
                        : isLastAvailable
                          ? "border-white/3 bg-white/1 text-slate-700 opacity-30 cursor-not-allowed"
                          : "border-white/6 bg-white/2 text-slate-400 hover:border-violet-400/40 hover:bg-white/5"
                    }
                  `}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Specific dates selection */}
      {selectionType === "dates" && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-[11px] font-medium text-slate-300">
                Select dates
              </p>
              <p className="text-[9px] text-slate-500 mt-0.5">
                Block dates, weekdays or full weeks · Keep one available
              </p>
            </div>

            <span className="text-[10px] text-slate-500 shrink-0">
              {selectedCount} selected
            </span>
          </div>

          {/* Weekday labels */}
          <div className="grid grid-cols-[30px_repeat(7,minmax(0,1fr))] gap-1.5 mb-2">
            <div />

            {weekLetters.map((day, index) => {
              const isSelected = isCalendarWeekdaySelected(index);

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleCalendarWeekday(index)}
                  aria-label={`Toggle all ${day} dates`}
                  aria-pressed={isSelected}
                  className={`
                    py-1.5 rounded-md text-[9px] font-semibold
                    transition-colors duration-200
                    ${
                      isSelected
                        ? "bg-white/10 text-slate-500 opacity-60"
                        : "text-slate-500 hover:bg-violet-500/10 hover:text-violet-300"
                    }
                  `}
                >
                  {day[0]}
                </button>
              );
            })}
          </div>

          {/* Calendar */}
          <div className="flex flex-col gap-1.5">
            {Array.from({ length: totalWeeks }).map((_, weekIndex) => {
              const isSelectedWeek = isWeekSelected(weekIndex);

              return (
                <div
                  key={weekIndex}
                  className="grid grid-cols-[30px_repeat(7,minmax(0,1fr))] gap-1.5"
                >
                  {/* Week selector */}
                  <button
                    type="button"
                    onClick={() => toggleWeek(weekIndex)}
                    aria-pressed={isSelectedWeek}
                    className={`
                      rounded-md text-[9px] font-semibold
                      transition-colors duration-200
                      ${
                        isSelectedWeek
                          ? "bg-white/10 text-slate-500 opacity-60"
                          : "text-slate-600 hover:bg-violet-500/10 hover:text-violet-300"
                      }
                    `}
                    title={`Toggle week ${weekIndex + 1}`}
                  >
                    W{weekIndex + 1}
                  </button>

                  {Array.from({ length: 7 }).map((_, dayIndex) => {
                    const dayNum = weekIndex * 7 + dayIndex - firstDay + 1;

                    if (dayNum < 1 || dayNum > totalD) {
                      return <div key={dayIndex} />;
                    }

                    const fullDate = getFullDate(dayNum);
                    const isPastDate = todayDate ? dayNum <= todayDate : false;

                    const isSelected =
                      !!fullDate && blockedDates.includes(fullDate);

                    const isLastAvailable =
                      !isSelected &&
                      getSelectedEligibleCount(blockedDates) >= maxBlockedDates;

                    const isDisabled =
                      isPastDate || !fullDate || isLastAvailable;

                    return (
                      <button
                        key={dayIndex}
                        type="button"
                        onClick={() => toggleDate(dayNum)}
                        disabled={isDisabled}
                        aria-pressed={isSelected}
                        className={`
                          h-9 rounded-lg border
                          text-xs font-semibold
                          transition-colors duration-200
                          ${
                            isPastDate || !fullDate
                              ? "border-white/3 bg-white/1 text-slate-700 opacity-30 cursor-not-allowed"
                              : isSelected
                                ? "border-white/8 bg-white/8 text-slate-500 opacity-50 cursor-pointer"
                                : isLastAvailable
                                  ? "border-white/3 bg-white/1 text-slate-700 opacity-30 cursor-not-allowed"
                                  : "border-white/6 bg-white/2 text-slate-400 hover:border-white/25 hover:bg-white/6"
                          }
                        `}
                      >
                        {dayNum}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="mt-4 flex items-center justify-end gap-2 border-t border-white/6 pt-3">
        <button
          type="button"
          onClick={handleCancel}
          className="rounded-lg border border-white/6 bg-white/2 px-3 py-1.5 text-[11px] font-medium text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-300"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={async () => {
            if (loading) return;
            await handleUpdate();
          }}
          className="rounded-lg border border-violet-400/25 bg-violet-500/15 px-3.5 py-1.5 text-[11px] font-medium text-violet-300 transition-colors hover:bg-violet-500/20"
        >
          {loading ? <CircleLoader /> : "Update"}
        </button>
      </div>
    </div>
  );
};

export default HabitDaySelector;
