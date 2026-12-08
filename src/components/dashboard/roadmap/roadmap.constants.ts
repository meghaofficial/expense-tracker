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
} from "lucide-react";

export const iconOptions: { name: string; icon: LucideIcon }[] = [
  { name: "database", icon: Database },
  { name: "book", icon: BookOpen },
  { name: "code", icon: Code2 },
  { name: "globe", icon: Globe },
  { name: "layers", icon: Layers },
  { name: "cpu", icon: Cpu },
  { name: "zap", icon: Zap },
  { name: "server", icon: Server },
  { name: "cloud", icon: Cloud },
  { name: "shield", icon: Shield },
  { name: "terminal", icon: Terminal },
  { name: "brain", icon: Brain },
  { name: "palette", icon: Palette },
  { name: "rocket", icon: Rocket },
  { name: "chart", icon: ChartNoAxesColumnIncreasing },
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
