import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { Zap, Check, GripVertical, Plus, Flag, Layers } from "lucide-react";
import { motion, Reorder, useDragControls } from "framer-motion";
import type { RoadmapNodeI, RoadmapResponseI } from "../roadmap.types";
import { states } from "../roadmap.utils";
import { roadmapNodeDefault } from "../roadmap.defaults";
import {
  DEFAULT_ACCENT,
  iconOptions,
  withAlpha,
  type TabName,
} from "../roadmap.constants";
import { axiosPrivate } from "../../../../api/axios";
import { useParams } from "react-router-dom";

const RoadmapTree = ({
  nodes,
  activeNode,
  setActiveNode,
  setFormStates,
  setActiveTab,
  setRoadmapData,
}: {
  nodes: RoadmapNodeI[];
  activeNode: RoadmapNodeI;
  setActiveNode: Dispatch<SetStateAction<RoadmapNodeI>>;
  setFormStates: Dispatch<SetStateAction<string>>;
  setActiveTab: Dispatch<SetStateAction<TabName>>;
  setRoadmapData: Dispatch<SetStateAction<RoadmapResponseI | null>>;
}) => {
  const getNodeStatus = (progress: any) => {
    if (progress === 100) return "completed";
    if (progress > 0) return "in-progress";
    return "pending";
  };

  const { id } = useParams();

  // Reordering logic

  const [orderedNodes, setOrderedNodes] = useState<RoadmapNodeI[]>(nodes);

  const [draggedNodeID, setDraggedNodeID] = useState<string | null>(null);
  // const [highlightedNodeID, setHighlightedNodeID] = useState<string | null>(
  //   null,
  // );

  const draggedIndexRef = useRef<number>(-1);

  useEffect(() => {
    setOrderedNodes(nodes);
  }, [nodes]);

  const latestOrderRef = useRef<RoadmapNodeI[]>(nodes);

  useEffect(() => {
    setOrderedNodes(nodes);
    latestOrderRef.current = nodes;
  }, [nodes]);

  const handleReorder = (newOrder: RoadmapNodeI[]) => {
    const draggedID = draggedNodeID;

    if (draggedID) {
      const newIndex = newOrder.findIndex((node) => node?._id === draggedID);

      // const oldIndex = draggedIndexRef.current;

      // Highlight the node next to the dragged node
      // if (newIndex > oldIndex) {
      //   setHighlightedNodeID(newOrder[newIndex - 1]?._id ?? null);
      // } else if (newIndex < oldIndex) {
      //   setHighlightedNodeID(newOrder[newIndex + 1]?._id ?? null);
      // }

      draggedIndexRef.current = newIndex;
    }
    latestOrderRef.current = newOrder;
    setOrderedNodes(newOrder);
  };

  const handleNodeDragStart = (nodeID: string) => {
    const index = orderedNodes.findIndex((node) => node?._id === nodeID);

    draggedIndexRef.current = index;
    setDraggedNodeID(nodeID);
  };

  const handleNodeDragEnd = () => {
    const finalOrder = latestOrderRef.current;

    // Only call the API if the order actually changed
    const changed = finalOrder.some((n, i) => n._id !== nodes[i]?._id);

    setDraggedNodeID(null);
    // setHighlightedNodeID(null);
    draggedIndexRef.current = -1;

    if (changed) handleReorderNodes(finalOrder);
  };

  const handleReorderNodes = async (reordered: RoadmapNodeI[]) => {
    // Re-number 1, 2, 3... to match the delete logic
    const withOrder = reordered.map((n, i) => ({ ...n, order: i + 1 }));

    let previous: RoadmapNodeI[] = [];
    setRoadmapData((prev) => {
      if (!prev) return prev;
      previous = prev.nodes;
      return { ...prev, nodes: withOrder };
    });

    try {
      const response = await axiosPrivate.patch(
        `/api/roadmap/${id}/nodes/order`,
        {
          nodes: withOrder.map((n) => ({ _id: n._id, order: n.order })),
        },
      );

      if (response.data.success) {
        setRoadmapData((prev) =>
          prev ? { ...prev, nodes: response.data.data } : prev,
        );
      }
    } catch (error) {
      console.error(error);
      setRoadmapData((prev) => (prev ? { ...prev, nodes: previous } : prev));
    }
  };

  return (
    <div>
      {nodes.length <= 0 ? (
        <div className="relative w-full flex items-center justify-center py-5 px-10 h-[calc(100vh-130px)]">
          <button
            onClick={() => setFormStates(states[0])}
            className=" flex items-center gap-3 px-6 py-4 rounded-xl border border-dashed border-violet-400/40 bg-violet-500/5 text-violet-300 hover:bg-violet-500/10 hover:border-violet-400/70 transition-colors duration-200 "
          >
            <Plus size={20} />

            <span className="text-sm font-medium">Add Your First Node</span>
          </button>
        </div>
      ) : (
        <div
          onClick={() => setActiveNode(roadmapNodeDefault)}
          className="relative w-full hide-scrollbar overflow-y-auto py-5 px-10 h-[calc(100vh-150px)]"
        >
          {/* Background Dots */}
          <div
            className="absolute inset-0 pointer-events-none opacity-25"
            style={{
              backgroundImage: "radial-gradient(#777 0.6px, transparent 0.6px)",
              backgroundSize: "18px 18px",
            }}
          />

          <div className="relative max-w-5xl mx-auto">
            {/* START */}
            <div className="flex justify-center relative z-20 mb-5">
              <div className="flex items-center gap-2 px-5 py-1.5 rounded-full border border-violet-400/70 bg-[#211936] text-xs font-semibold text-white shadow-[0_0_12px_rgba(139,92,246,0.2)]">
                <span className="text-violet-300">▶</span>
                START
              </div>
            </div>

            {/* Central Line */}
            <div className="absolute left-1/2 top-4 bottom-5 w-0.5 -translate-x-1/2 bg-linear-to-b from-violet-500 via-violet-400/60 to-violet-600 z-0" />

            {/* Nodes */}
            <Reorder.Group
              axis="y"
              values={orderedNodes}
              onReorder={handleReorder}
              className="relative z-10 flex flex-col gap-5 list-none p-0 m-0"
            >
              {orderedNodes.map((node: RoadmapNodeI, index) => {
                const total = node.task?.length ?? 0;
                const done = node.task?.filter((t) => t.completed).length ?? 0;
                const progress =
                  total === 0 ? 0 : Math.round((done / total) * 100);
                const status = getNodeStatus(progress);
                const accent = node.accent_color || DEFAULT_ACCENT;

                const isLeft = index % 2 === 0;
                // const isDraggable = canDragNode(status);
                const isDraggable = true;
                const isDragging = draggedNodeID === node?._id;
                const isActive = activeNode._id === node?._id;

                const SelectedIcon =
                  iconOptions.find((item) => item.name === node.icon?.value)
                    ?.icon || Layers;

                return (
                  <SortableNode
                    key={node?._id}
                    node={node}
                    disabled={!isDraggable}
                    onDragStart={() => handleNodeDragStart(node?._id)}
                    onDragEnd={handleNodeDragEnd}
                  >
                    {(startDrag) => (
                      <div className="relative grid grid-cols-[1fr_40px_1fr] items-center min-h-37.5">
                        {/* Node Card */}
                        <motion.div
                          layout="position"
                          animate={{
                            opacity: isDragging ? 0.6 : 1,
                            scale: isDragging ? 1.02 : 1,
                          }}
                          className={` relative ${isLeft ? "col-start-1" : "col-start-3"} border rounded-xl p-3 cursor-pointer transition-all duration-300 `}
                          style={{
                            borderColor: isActive
                              ? accent
                              : withAlpha(accent, 0.45),
                            backgroundColor: isActive
                              ? withAlpha(accent, 0.12)
                              : "#12131d",
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setFormStates(states[1]);
                            setActiveNode(node);
                            setActiveTab("Details");
                          }}
                        >
                          {/* Drag Handle */}
                          <button
                            type="button"
                            onPointerDown={(e) => {
                              e.stopPropagation();

                              if (isDraggable) {
                                startDrag(e);
                              }
                            }}
                            onClick={(e) => e.stopPropagation()}
                            title={
                              isDraggable
                                ? "Drag to reorder"
                                : "Only not-started nodes can be reordered"
                            }
                            className={`
                          absolute right-2 top-2 z-30
                          p-1.5 rounded-lg bg-[#1c1c29]
                          border border-white/10 transition-colors
                          ${
                            isDraggable
                              ? "text-gray-400 hover:text-violet-300 cursor-grab active:cursor-grabbing"
                              : "text-gray-600 cursor-not-allowed opacity-50"
                          }
                        `}
                          >
                            <GripVertical size={15} />
                          </button>

                          <div className="flex gap-3">
                            {/* Icon */}
                            <div
                              className="w-7 h-7 shrink-0 rounded-lg flex items-center justify-center border border-white/10"
                              style={{
                                backgroundColor: withAlpha(accent, 0.15),
                                color: accent,
                              }}
                            >
                              <SelectedIcon
                                size={19}
                                style={{ color: accent }}
                              />
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0 pr-5">
                              <h3 className="text-[12px] font-semibold text-white">
                                {node?.title}
                              </h3>
                              <div className="flex items-center gap-2">
                                <p className="text-[11px] text-gray-300 mt-1">
                                  {node?.task?.length || 0} tasks
                                </p>
                                {node.resources.length > 0 && (
                                  <p className="text-[11px] text-gray-300 mt-1">
                                    {node?.resources?.length || 0} resources
                                  </p>
                                )}
                              </div>

                              <p className="text-[10px] text-gray-400 mt-2 leading-relaxed line-clamp-1">
                                {node?.description}
                              </p>

                              {/* Progress */}
                              <div className="flex-1 h-1.5 rounded-full bg-gray-700/70 overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all duration-300"
                                  style={{
                                    width: `${progress}%`,
                                    backgroundColor: accent,
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        </motion.div>

                        {/* Central Circle */}
                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                          <motion.div
                            animate={{
                              opacity: isDragging ? 0.6 : 1,
                              scale: isActive ? 1.12 : 1,
                            }}
                            transition={{
                              type: "spring",
                              stiffness: 400,
                              damping: 22,
                            }}
                            className={`
                          w-5 h-5 rounded-full
                          flex items-center justify-center border-2
                          transition-colors duration-300
                          ${
                            isActive
                              ? "bg-violet-500 border-violet-300"
                              : status === "completed"
                                ? "bg-emerald-500 border-emerald-400"
                                : status === "in-progress"
                                  ? "bg-blue-600 border-blue-400"
                                  : "bg-[#101018] border-gray-400"
                          }
                        `}
                          >
                            {isActive ? (
                              <span className="w-1.5 h-1.5 rounded-full bg-white" />
                            ) : status === "completed" ? (
                              <Check size={12} className="text-white" />
                            ) : status === "in-progress" ? (
                              <Zap size={12} className="text-white" />
                            ) : null}
                          </motion.div>
                        </div>

                        {/* Horizontal Connection */}
                        <div
                          className={`
                      absolute top-1/2 h-0.5 transition-all duration-300
                      ${isActive ? "bg-violet-400 shadow-[0_0_4px_rgba(167,139,250,0.5)]" : "bg-violet-400/50"}
                      ${isLeft ? "left-[calc(50%-20px)] w-5" : "left-1/2 w-5"}
                    `}
                        />
                      </div>
                    )}
                  </SortableNode>
                );
              })}
            </Reorder.Group>

            {/* FINISH */}
            <div className="relative z-20 flex justify-center mt-6">
              <div className="flex items-center gap-2 px-5 py-1.5 rounded-full border border-violet-400/70 bg-[#211936] text-xs font-semibold text-white shadow-[0_0_12px_rgba(139,92,246,0.2)]">
                <Flag size={13} className="text-violet-400" />
                FINISH
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface SortableNodeProps {
  node: RoadmapNodeI;
  disabled: boolean;
  children: (startDrag: (e: React.PointerEvent) => void) => React.ReactNode;
  onDragStart: () => void;
  onDragEnd: () => void;
}

const SortableNode = ({
  node,
  disabled,
  children,
  onDragStart,
  onDragEnd,
}: SortableNodeProps) => {
  const controls = useDragControls();

  return (
    <Reorder.Item
      value={node}
      drag="y"
      dragListener={false}
      dragControls={controls}
      layout="position"
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      whileDrag={{
        scale: 1.02,
        zIndex: 50,
      }}
      transition={{
        layout: {
          type: "spring",
          stiffness: 320,
          damping: 30,
          mass: 0.8,
        },
      }}
      className="relative list-none"
      style={{
        touchAction: "pan-y",
      }}
    >
      {children((e) => {
        if (!disabled) {
          controls.start(e);
        }
      })}
    </Reorder.Item>
  );
};

export default RoadmapTree;
