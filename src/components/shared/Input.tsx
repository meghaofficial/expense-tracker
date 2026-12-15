import { type ReactNode } from "react";
import { inputClasses } from "../dashboard/roadmap/roadmap.styles";

type InputProps = {
  label: string;
  type?: "input" | "textarea" | "group";
  value?: string | number;
  onChange?: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  rows?: number;
  maxLength?: number;
  description?: string;
  inputType?: string;
  min?: number;
  step?: string;
  children?: ReactNode;
};

const Input = ({
  label,
  type = "input",
  value,
  onChange,
  placeholder,
  required = false,
  error,
  rows = 3,
  maxLength,
  description,
  inputType = "text",
  min,
  step,
  children,
}: InputProps) => {
  return (
    <div className="mb-3">
      <label className="block text-xs font-medium text-gray-200 mb-2">
        {label}
        {required && <span className="text-red-400 ml-1">*</span>}
      </label>

      {type === "input" && (
        <input
          type={inputType}
          value={value ?? ""}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          min={min}
          step={step}
          className={inputClasses}
        />
      )}

      {type === "textarea" && (
        <textarea
          value={value ?? ""}
          onChange={(e) =>
            onChange?.(
              maxLength ? e.target.value.slice(0, maxLength) : e.target.value,
            )
          }
          placeholder={placeholder}
          rows={rows}
          className={inputClasses}
        />
      )}

      {type === "group" && (
        <div className="grid grid-cols-2 gap-3">{children}</div>
      )}

      {description && (
        <p className="text-xs text-gray-500 mt-2">{description}</p>
      )}

      {error && <p className="text-xs text-red-400 mt-2">{error}</p>}
    </div>
  );
};

export default Input;
