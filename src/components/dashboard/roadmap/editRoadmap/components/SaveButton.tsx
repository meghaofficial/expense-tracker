import { Check } from "lucide-react";
import CircleLoader from "../../../../loaders/CircleLoader";

interface SaveButtonProps {
  onClick: () => void;
  label?: string;
  loading: boolean;
}

const SaveButton = ({
  onClick,
  label = "Save changes",
  loading,
}: SaveButtonProps) => (
  <button
    type="button"
    onClick={async () => {
      if (loading) return;
      await onClick();
    }}
    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-linear-to-r from-violet-600 to-purple-600 border border-violet-400/40 text-xs font-semibold text-white shadow-[0_0_12px_rgba(139,92,246,0.2)] hover:brightness-110 transition-all"
  >
    {loading ? (
      <CircleLoader />
    ) : (
      <div className="flex items-center gap-2">
        <Check size={16} />
        {label}
      </div>
    )}
  </button>
);

export default SaveButton;
