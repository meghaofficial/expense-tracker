import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import MidSection from "./MidSection";
import EditNodeForm from "./EditNodeForm";
import { states } from "../roadmap.utils";
import EditRoadmapForm from "./EditRoadmapForm";
import { useParams } from "react-router-dom";
import { axiosPrivate } from "../../../../api/axios";
import {
  type RoadmapNodeI,
  type GetRoadmapResponseI,
  type RoadmapResponseI,
  type RoadmapI,
} from "../roadmap.types";
import { roadmapNodeDefault } from "../roadmap.defaults";

const EditRoadmap = ({
  isSidebarOpen,
  // getRoadmaps,
  setRoadmapList,
}: {
  isSidebarOpen: boolean;
  // getRoadmaps: () => void;
  setRoadmapList: Dispatch<SetStateAction<RoadmapI[]>>;
}) => {
  const { id } = useParams();
  const [activeNode, setActiveNode] =
    useState<RoadmapNodeI>(roadmapNodeDefault);
  const [formStates, setFormStates] = useState<string>(states[2]);
  const [roadmapData, setRoadmapData] = useState<RoadmapResponseI | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialData, setInitialData] = useState<
    Pick<
      RoadmapI,
      | "_id"
      | "name"
      | "description"
      | "icon"
      | "category"
      | "expected_completion_time"
    >
  >({
    name: "",
    description: "",
    icon: { value: "lucide:code-2", icon_type: "icon" },
    category: "",
    expected_completion_time: { value: 90, unit: "days" },
  });

  const getRoadmapDetails = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const response = await axiosPrivate.get<GetRoadmapResponseI>(
        `/api/roadmap/${id}`,
      );
      if (response.data.success) {
        setRoadmapData(response?.data?.data);
        const {
          _id,
          name,
          description,
          icon,
          category,
          expected_completion_time,
        } = response.data.data;
        setInitialData({
          _id,
          name,
          description,
          icon,
          category,
          expected_completion_time,
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getRoadmapDetails();
  }, [id]);

  return (
    <div className="flex">
      <div className="w-[65%]">
        {loading ? (
          <MidSectionSkeleton />
        ) : (
          <MidSection
            setActiveNode={setActiveNode}
            activeNode={activeNode}
            isSidebarOpen={isSidebarOpen}
            roadmapData={roadmapData}
            formStates={formStates}
            setFormStates={setFormStates}
          />
        )}
      </div>
      <div className="w-[35%]">
        {formStates === states[0] && (
          <EditNodeForm
            node={roadmapNodeDefault}
            order={
              activeNode._id ? activeNode.order : roadmapData?.nodes.length || 0
            }
            setRoadmapData={setRoadmapData}
            setRoadmapList={setRoadmapList}
            setActiveNode={setActiveNode}
          />
        )}
        {formStates === states[1] && (
          <EditNodeForm
            node={activeNode}
            order={
              activeNode._id ? activeNode.order : roadmapData?.nodes.length || 0
            }
            setRoadmapData={setRoadmapData}
            setRoadmapList={setRoadmapList}
            setActiveNode={setActiveNode}
          />
        )}
        {formStates === states[2] && (
          <EditRoadmapForm
            initialData={initialData}
            getRoadmapDetails={getRoadmapDetails}
            // getRoadmaps={getRoadmaps}
            setRoadmapList={setRoadmapList}
          />
        )}
      </div>
    </div>
  );
};

const MidSectionSkeleton = () => {
  return (
    <div className="w-full bg-[#101015] pt-4 animate-pulse">
      {/* Top Section */}
      <div className="flex items-center justify-between gap-4 px-5 pb-4 border-b border-white/10">
        {/* Left Details */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Icon */}
          <div className="w-10 h-10 shrink-0 rounded-lg bg-white/6 border border-white/5" />

          {/* Title and Description */}
          <div className="min-w-0 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className="h-3.5 w-32 rounded bg-white/10" />
              <div className="h-4 w-14 rounded-full bg-white/6" />
              <div className="h-3.5 w-3.5 rounded bg-white/6" />
            </div>

            <div className="h-2.5 w-52 max-w-full rounded bg-white/6" />
          </div>
        </div>

        {/* Add Node */}
        <div className="h-8 w-24 shrink-0 rounded-lg bg-white/6 border border-white/10" />
      </div>

      {/* Roadmap Tree Skeleton */}
      <RoadmapTreeSkeleton />
    </div>
  );
};

const RoadmapTreeSkeleton = () => {
  return (
    <div className="relative w-full h-[calc(100vh-130px)] overflow-hidden py-5 px-10 animate-pulse">
      {/* Background Dots */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage: "radial-gradient(#777 0.6px, transparent 0.6px)",
          backgroundSize: "18px 18px",
        }}
      />

      <div className="relative max-w-5xl mx-auto">
        {/* Central Vertical Line */}
        <div className="absolute left-1/2 top-4 bottom-5 w-0.5 -translate-x-1/2 bg-violet-500/20" />

        <div className="relative z-10 flex flex-col gap-5">
          {[0, 1, 2, 3].map((item) => {
            const isLeft = item % 2 === 0;

            return (
              <div
                key={item}
                className="relative grid grid-cols-[1fr_40px_1fr] items-center min-h-37.5"
              >
                {/* Node Card */}
                <div
                  className={`
                    ${isLeft ? "col-start-1" : "col-start-3"}
                    rounded-xl border border-white/[0.07]
                    bg-[#12131d] p-3
                  `}
                >
                  <div className="flex gap-3">
                    {/* Icon */}
                    <div className="w-10 h-10 shrink-0 rounded-lg bg-white/6" />

                    {/* Content */}
                    <div className="flex-1 min-w-0 pr-5 space-y-3">
                      <div className="h-3 w-2/3 rounded bg-white/10" />

                      <div className="h-2 w-1/3 rounded bg-white/6" />

                      <div className="h-2 w-full rounded bg-white/5 mt-2" />

                      {/* Progress */}
                      <div className="flex items-center gap-2 pt-1">
                        <div className="flex-1 h-1.5 rounded-full bg-white/6" />
                        <div className="h-2 w-7 rounded bg-white/8" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Central Circle */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                  <div className="w-5 h-5 rounded-full bg-[#101018] border-2 border-violet-400/30" />
                </div>

                {/* Horizontal Connection */}
                <div
                  className={`
                    absolute top-1/2 h-0.5 w-5
                    bg-violet-400/20
                    ${isLeft ? "left-[calc(50%-20px)]" : "left-1/2"}
                  `}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default EditRoadmap;
