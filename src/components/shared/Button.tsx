import { type ReactNode } from "react";

const buttonStyles = {
  default:
    "border border-violet-400/25 bg-violet-500/15 text-violet-300 hover:bg-violet-500/20",
  cancel:
    "border border-white/6 bg-white/2 text-slate-400 hover:bg-white/5 hover:text-slate-300",
  delete:
    "border border-red-400/25 bg-red-500/15 text-red-300 hover:bg-red-500/20",
  solid:
    "border border-violet-500 bg-violet-600 text-white hover:bg-violet-500",
  gradient:
    "border border-violet-400/30 bg-linear-to-r from-violet-600 to-indigo-600 hover:brightness-110 transition",
};

const sizeStyles = {
  default: "text-[11.5px]",
  small: "text-sm",
  medium: "text-md",
  large: "text-lg",
};

type ButtonProps = {
  type: keyof typeof buttonStyles;
  onClick: () => void;
  children: ReactNode;
  size?: keyof typeof sizeStyles;
  fullWidth?: boolean;
};

const Button = ({
  type,
  onClick,
  children,
  size = "default",
  fullWidth = false,
}: ButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg px-3.5 py-1.5 font-medium transition-colors ${
        sizeStyles[size]
      } ${buttonStyles[type]} ${fullWidth ? "flex flex-1 items-center justify-center" : ""}`}
    >
      {children}
    </button>
  );
};

export default Button;
