export const getNodeStyles = (status: any) => {
  switch (status) {
    case "completed":
      return {
        border: "border-emerald-500/70",
        glow: "shadow-[0_0_20px_rgba(16,185,129,0.12)]",
        progress: "bg-emerald-400",
        icon: "bg-emerald-500/20 text-emerald-400",
      };

    case "in-progress":
      return {
        border: "border-blue-500/80",
        glow: "shadow-[0_0_22px_rgba(59,130,246,0.2)]",
        progress: "bg-gradient-to-r from-blue-500 to-sky-400",
        icon: "bg-blue-500/20 text-blue-400",
      };

    default:
      return {
        border: "border-violet-400/30",
        glow: "hover:shadow-[0_0_18px_rgba(139,92,246,0.12)]",
        progress: "bg-violet-500",
        icon: "bg-violet-500/20 text-violet-400",
      };
  }
};

type TimeUnit = "days" | "weeks" | "months" | "years";

interface ExpectedCompletionTime {
  value: number | null;
  unit: TimeUnit | null;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Deadline = createdAt + value * unit
const getDeadline = (createdAt: Date, value: number, unit: TimeUnit) => {
  const d = new Date(createdAt);
  switch (unit) {
    case "days":
      d.setDate(d.getDate() + value);
      break;
    case "weeks":
      d.setDate(d.getDate() + value * 7);
      break;
    case "months":
      d.setMonth(d.getMonth() + value);
      break;
    case "years":
      d.setFullYear(d.getFullYear() + value);
      break;
  }
  return d;
};

// Calendar difference between two dates (from <= to)
const diffYMD = (from: Date, to: Date) => {
  let years = to.getFullYear() - from.getFullYear();
  let months = to.getMonth() - from.getMonth();
  let days = to.getDate() - from.getDate();

  if (days < 0) {
    months -= 1;
    // borrow the length of the month before `to`
    days += new Date(to.getFullYear(), to.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days };
};

export const getRemainingTime = (
  createdAt: string | Date,
  expected?: ExpectedCompletionTime | null,
  now: Date = new Date(),
): string | null => {
  if (!expected?.value || !expected.unit) return null;

  const start = new Date(createdAt);
  if (isNaN(start.getTime())) return null;

  const deadline = getDeadline(start, expected.value, expected.unit);
  const overdue = now > deadline;

  // Always diff earlier -> later
  const [from, to] = overdue ? [deadline, now] : [now, deadline];
  const { years, months, days } = diffYMD(from, to);

  let parts: string[] = [];

  if (expected.unit === "days" || expected.unit === "weeks") {
    // days only
    const totalDays = Math.ceil((to.getTime() - from.getTime()) / MS_PER_DAY);
    parts = [plural(totalDays, "day")];
  } else if (expected.unit === "months") {
    // months + days, or days only if less than a month
    const totalMonths = years * 12 + months;
    if (totalMonths > 0) parts.push(plural(totalMonths, "month"));
    if (days > 0 || totalMonths === 0) parts.push(plural(days, "day"));
  } else {
    // years + months + days, dropping the larger units when they are 0
    if (years > 0) parts.push(plural(years, "year"));
    if (months > 0) parts.push(plural(months, "month"));
    if (days > 0 || (years === 0 && months === 0)) {
      parts.push(plural(days, "day"));
    }
  }

  const text = parts.join(" ");

  if (overdue) return `Overdue by ${text}`;
  if (years === 0 && months === 0 && days === 0) return "Due today";
  return `${text} left`;
};

export const withAlpha = (hex: string, alpha: number) => {
  let h = hex.replace("#", "");
  if (h.length === 3)
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  const a = Math.round(alpha * 255)
    .toString(16)
    .padStart(2, "0");
  return `#${h}${a}`;
};
