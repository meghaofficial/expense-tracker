import { useState } from "react";
import { Pencil, Sparkles, Check } from "lucide-react";
import AiForm from "./AiForm";
import ManualForm from "./ManualForm";

type CreationMode = "manual" | "ai";

const CreateRoadmap = ({
  isSidebarOpen,
  getRoadmaps,
}: {
  isSidebarOpen: boolean;
  getRoadmaps: () => void;
}) => {
  const [mode, setMode] = useState<CreationMode>("manual");

  return (
    <div className="relative w-full mx-auto overflow-hidden bg-[#101015]">
      <div className="border-b border-white/10 px-6 py-3">
        <div className={`${!isSidebarOpen && "left-8 relative"}`}>
          <p className="font-bold">Create a new Roadmap</p>
          <p className="text-gray-400 text-[12px]">
            Set up your learning journey your way
          </p>
        </div>
      </div>

      <div className="relative z-10 p-5 sm:p-6 h-[calc(100vh-125px)] overflow-y-auto hide-scrollbar flex justify-center">
        <div className={`${isSidebarOpen ? "w-full" : "w-[70%]"}`}>
          {/* Creation Mode */}
          <div className="grid grid-cols-2 gap-3">
            {/* Manual Card */}
            <button
              type="button"
              onClick={() => setMode("manual")}
              className={`relative text-left p-4 rounded-xl border transition-all duration-200
              ${
                mode === "manual"
                  ? "border-violet-400 bg-violet-500/10"
                  : "border-white/15 bg-[#14151e] hover:border-white/30"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-[#29283c] border border-white/10 flex items-center justify-center mb-3">
                <Pencil size={21} className="text-violet-300" />
              </div>

              <h3 className="text-sm sm:text-base font-semibold text-white">
                Build manually
              </h3>

              <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                Start from scratch and add milestones, topics and tasks
                yourself.
              </p>

              {mode === "manual" && (
                <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-violet-500 flex items-center justify-center">
                  <Check size={12} />
                </div>
              )}
            </button>

            {/* AI Card */}
            <button
              type="button"
              onClick={() => setMode("ai")}
              className={`relative text-left p-4 rounded-xl border transition-all duration-200
              ${
                mode === "ai"
                  ? "border-violet-400 bg-linear-to-br from-violet-500/15 to-purple-500/5"
                  : "border-white/15 bg-[#14151e] hover:border-white/30"
              }`}
            >
              {/* {mode === "ai" && (
                <span className="absolute top-3 right-3 text-[10px] font-medium text-white bg-violet-600 border border-violet-400/50 px-2 py-1 rounded-full">
                  Recommended
                </span>
              )} */}

              <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-400/20 flex items-center justify-center mb-3">
                <Sparkles size={22} className="text-purple-300" />
              </div>

              <h3 className="text-sm sm:text-base font-semibold text-white">
                Generate with AI
              </h3>

              <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                Describe your goal and let AI create a structured roadmap for
                you.
              </p>

              {mode === "ai" && (
                <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-violet-500 flex items-center justify-center">
                  <Check size={12} />
                </div>
              )}
            </button>
          </div>

          {mode === "ai" ? (
            <AiForm />
          ) : (
            <ManualForm getRoadmaps={getRoadmaps} />
          )}
        </div>

        {/* Divider */}
        {/* <div className="flex items-center gap-4 my-5">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-sm text-gray-500">or</span>
          <div className="flex-1 h-px bg-white/10" />
        </div> */}

        {/* Empty Roadmap */}
        {/* <div className="flex justify-center">
          <button
            type="button"
            onClick={onCreateEmpty}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm text-gray-200 bg-[#171821] border border-white/15 hover:border-violet-400/60 hover:bg-violet-500/10 transition-all"
          >
            <Plus size={18} />
            Build an Empty Roadmap
          </button>
        </div> */}
      </div>
    </div>
  );
};

export default CreateRoadmap;
