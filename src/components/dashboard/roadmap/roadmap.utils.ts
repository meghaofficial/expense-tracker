import {
  BookOpen,
  Brain,
  Briefcase,
  Code2,
  Database,
  Globe,
  Layers,
  Palette,
} from "lucide-react";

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

export const iconOptions = [
  { label: "Database", value: "Database", Icon: Database },
  { label: "Code", value: "Code2", Icon: Code2 },
  { label: "Brain", value: "Brain", Icon: Brain },
  { label: "Globe", value: "Globe", Icon: Globe },
  { label: "Layers", value: "Layers", Icon: Layers },
  { label: "Book", value: "BookOpen", Icon: BookOpen },
  { label: "Work", value: "Briefcase", Icon: Briefcase },
  { label: "Design", value: "Palette", Icon: Palette },
];

export const categories = [
  "Development",
  "Data Science",
  "Design",
  "Business",
  "AI & Machine Learning",
  "Personal Growth",
  "Other",
];

export const durations = [
  "1 Week",
  "2 Weeks",
  "1 Month",
  "2 Months",
  "3 Months",
  "6 Months",
  "1 Year",
  "Custom",
];

export const inputClasses = `
w-full bg-[#191a24] border border-[#414251]
rounded-lg px-3 py-2 text-xs text-white
outline-none transition-all
focus:border-violet-400
placeholder:text-gray-500
`;

export const labelClasses = "block text-xs font-medium text-gray-200 mb-2";

export const states = {
  0: "new_node",
  1: "edit_node",
  2: "edit_roadmap",
};

export const selectClasses =
  "w-full appearance-none bg-[#191923] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-gray-200 outline-none hover:border-violet-400/40 focus:border-violet-400 transition-all cursor-pointer";
