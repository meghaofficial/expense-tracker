import {
  Database,
  BookOpen,
  Code2,
  Globe,
  Layers,
  Cpu,
  Zap,
  Server,
  Cloud,
  Shield,
  Terminal,
  Brain,
  Palette,
  Rocket,
  ChartNoAxesColumnIncreasing,
  type LucideIcon,
  Network,
  Workflow,
  Target,
  Trophy,
  Medal,
  Flag,
  Award,
  Mountain,
  TrendingUp,
  CalendarDays,
  Clock,
  Timer,
  CircleCheck,
  ListChecks,
  Repeat,
  Flame,
  Crosshair,
  Hourglass,
  Coffee,
  Wallet,
  Settings,
  BriefcaseBusiness,
  KeyRound,
  WandSparkles,
  Compass,
  Sparkles,
  Puzzle,
  Camera,
  Music,
  Paintbrush,
  PersonStanding,
  Bike,
  Footprints,
  Heart,
  Dumbbell,
  GraduationCap,
  Lightbulb,
  NotebookPen,
  Library,
  Pencil,
  Activity,
} from "lucide-react";

export const iconOptions: { name: string; icon: LucideIcon }[] = [
  // Learning & Knowledge
  { name: "book", icon: BookOpen },
  { name: "graduation", icon: GraduationCap },
  { name: "brain", icon: Brain },
  { name: "lightbulb", icon: Lightbulb },
  { name: "notebook", icon: NotebookPen },
  { name: "library", icon: Library },
  { name: "pencil", icon: Pencil },

  // Development & Technology
  { name: "code", icon: Code2 },
  { name: "database", icon: Database },
  { name: "terminal", icon: Terminal },
  { name: "cpu", icon: Cpu },
  { name: "server", icon: Server },
  { name: "cloud", icon: Cloud },
  { name: "globe", icon: Globe },
  { name: "layers", icon: Layers },
  { name: "network", icon: Network },
  { name: "workflow", icon: Workflow },

  // Goals & Achievement
  { name: "target", icon: Target },
  { name: "trophy", icon: Trophy },
  { name: "medal", icon: Medal },
  { name: "flag", icon: Flag },
  { name: "award", icon: Award },
  { name: "rocket", icon: Rocket },
  { name: "mountain", icon: Mountain },
  { name: "chart", icon: ChartNoAxesColumnIncreasing },
  { name: "trending", icon: TrendingUp },

  // Discipline & Productivity
  { name: "calendar", icon: CalendarDays },
  { name: "clock", icon: Clock },
  { name: "timer", icon: Timer },
  { name: "check-circle", icon: CircleCheck },
  { name: "list", icon: ListChecks },
  { name: "repeat", icon: Repeat },
  { name: "flame", icon: Flame },
  { name: "zap", icon: Zap },
  { name: "focus", icon: Crosshair },
  { name: "hourglass", icon: Hourglass },

  // Health & Fitness
  { name: "dumbbell", icon: Dumbbell },
  { name: "activity", icon: Activity },
  { name: "heart", icon: Heart },
  { name: "footprints", icon: Footprints },
  { name: "bike", icon: Bike },
  { name: "running", icon: PersonStanding },

  // Creativity & Personal Growth
  { name: "palette", icon: Palette },
  { name: "paintbrush", icon: Paintbrush },
  { name: "music", icon: Music },
  { name: "camera", icon: Camera },
  { name: "puzzle", icon: Puzzle },
  { name: "sparkles", icon: Sparkles },
  { name: "compass", icon: Compass },
  { name: "wand", icon: WandSparkles },

  // General
  { name: "shield", icon: Shield },
  { name: "key", icon: KeyRound },
  { name: "briefcase", icon: BriefcaseBusiness },
  { name: "settings", icon: Settings },
  { name: "wallet", icon: Wallet },
  { name: "coffee", icon: Coffee },
];

export const accentColors = [
  { name: "Blue", value: "#3B9EFF" },
  { name: "Violet", value: "#A78BFA" },
  { name: "Green", value: "#34D399" },
  { name: "Orange", value: "#FB923C" },
  { name: "Pink", value: "#F472B6" },
  { name: "Cyan", value: "#22D3EE" },
];

export const DEFAULT_ACCENT = accentColors[0].value;

export const TABS = ["Details", "Tasks", "Resources"] as const;
export type TabName = (typeof TABS)[number];

export const inputClasses = `
  w-full bg-[#191a24] border border-[#414251]
  rounded-lg px-3 py-2 text-xs text-white
  outline-none transition-all
  focus:border-violet-400
  placeholder:text-gray-500
`;

export const labelClasses = "block text-xs font-medium text-gray-200 mb-2";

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
