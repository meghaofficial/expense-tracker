import { useEffect, useState } from "react";
import AnalysisMainComponent from "../dashboard/analysis/AnalysisMainComponent";
import TrackMainComponent from "../dashboard/track/TrackMainComponent";
import { formattedText, notify } from "../../helper";
import { axiosPrivate } from "../../api/axios";
import PageLoader from "../loaders/PageLoader";
import type { DashboardI, PlanI, SubscriptionI } from "../../types";
import NavigationBar from "../shared/NavigationBar";
import { useIsMobile } from "../hooks/mobileHook";
import HistoryMainComponent from "../dashboard/history/HistoryMainComponent";
import Fallback from "../shared/Fallback";
import CalandarMainComponent from "../dashboard/calander/CalandarMainComponent";
import FreeSubsConfirm from "../dashboard/subscription/FreeSubsConfirm";
import SubsPlans from "../dashboard/subscription/SubsPlans";
import Popup from "../shared/Popup";
import {
  LuCalendarDays,
  LuChartNoAxesCombined,
  LuHistory,
  LuListChecks,
  LuMap,
} from "react-icons/lu";
import { FiChevronDown } from "react-icons/fi";
import RoadmapMainComponent from "../dashboard/roadmap/RoadmapMainComponent";
import { useLocation, useNavigate } from "react-router-dom";
import DashboardSidebar from "../dashboard/DashboardSidebar";
import PlanMainComponent from "../dashboard/plan/PlanMainComponent";

const MASTER_MENU = [
  { key: "track", label: "Monthly Habit", url: "/monthly-habit" },
  { key: "roadmap", label: "Roadmap", url: "/roadmap" },
  { key: "plan", label: "Plan", url: "/plan" },
  { key: "analysis", label: "Analysis", url: "/analysis" },
  { key: "history", label: "History", url: "/history" },
  { key: "calandar", label: "Calandar", url: "/calendar" },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("track");
  const [openPopup, setOpenPopup] = useState(false);
  const [freeTrialLoading, setFreeTrialLoading] = useState(false);
  const [plansList, setPlansList] = useState<PlanI[]>([]);
  const [dashLoading, setDashLoading] = useState(false);
  const [showFree, setShowFree] = useState(false);
  const [dashboardData, setDashboardData] = useState<DashboardI>({
    _id: "",
    userID: "",
    month: 0,
    year: 0,
    totalTasks: 0,
    totalDays: 0,
    totalCount: 0,
    firstDay: 0,
  });
  const [openPlan, setOpenPlan] = useState(false);
  const [activeMonth, setActiveMonth] = useState<SubscriptionI | any>({});
  const [activeSubsLoading, setActiveSubsLoading] = useState(false);
  const [fallback, setFallback] = useState(false);
  const isMobile = useIsMobile();
  const menuIcons: Record<string, React.ReactNode> = {
    track: <LuListChecks />,
    analysis: <LuChartNoAxesCombined />,
    calandar: <LuCalendarDays />,
    history: <LuHistory />,
    roadmap: <LuMap />,
  };

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeMenu = MASTER_MENU.find((item) => item.key === activeTab);

  const handleSubscribe = async (planID: string, amount: number) => {
    setFreeTrialLoading(true);
    try {
      const res = await axiosPrivate.post("/api/subscribe", { planID, amount });

      if (res?.data?.success) {
        notify.success(res?.data?.message);
        if (amount === 0) {
          setOpenPopup(false);
        } else {
          setOpenPlan(false);
        }
        await getActiveSubscription();
      }
    } catch (error) {
      console.error(error);
      notify.error("Please try again.");
    } finally {
      setFreeTrialLoading(false);
    }
  };

  const getPlans = async (showFree: boolean) => {
    try {
      const res = await axiosPrivate.get(
        `/api/get-plans?type=${showFree ? "free" : "paid"}`,
      );
      if (res?.data?.success) {
        setPlansList(res?.data?.plans || []);
      }
    } catch (error) {
      console.error(error);
    }
  };
  const getDashboard = async () => {
    setDashLoading(true);
    try {
      const res = await axiosPrivate.get("/api/dashboard");
      if (res?.data?.success) {
        setDashboardData(res?.data?.monthData);
      }
    } catch (error) {
    } finally {
      setDashLoading(false);
    }
  };

  const getActiveSubscription = async () => {
    setActiveSubsLoading(true);
    try {
      const res = await axiosPrivate.get("/api/active-subscription");
      if (res?.data?.success) {
        const subscription = res?.data?.subscription;
        setActiveMonth(subscription);
        const hasUsedFree = !res?.data?.hasUsedFree;
        setShowFree(!hasUsedFree);
        if (subscription) await getDashboard();
        else await getPlans(hasUsedFree);
      }
    } catch (error) {
      if ((error as any).response.status === 500) {
        setFallback(true);
      }
    } finally {
      setActiveSubsLoading(false);
    }
  };

  useEffect(() => {
    getActiveSubscription();
  }, []);

  useEffect(() => {
    const path = location.pathname;

    switch (true) {
      case path === "/analysis":
        setActiveTab("analysis");
        break;
      case path === "/calendar":
        setActiveTab("calandar");
        break;
      case path === "/history":
        setActiveTab("history");
        break;
      case path === "/roadmap":
      case path.startsWith("/roadmap/"):
        setActiveTab("roadmap");
        break;
      case path === "/plan":
        setActiveTab("plan");
        break;

      default:
        setActiveTab("track");
        break;
    }
  }, [location.pathname]);

  return (
    <>
      {fallback ? (
        <Fallback />
      ) : (
        <div className="relative min-h-screen">
          {/* Upper sticky bar: slim, logo on left, profile section on right */}
          <header className="sticky top-0 z-40 w-full h-14 px-3 flex items-center justify-between border-b border-white/8 light:border-slate-200/80 backdrop-blur-xl">
            <NavigationBar />
          </header>

          {/* Left-side Navigation Rail for lg screens */}
          <DashboardSidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            masterMenu={MASTER_MENU}
          />

          <div
            className={`${activeTab === "roadmap" || activeTab === "plan" ? "lg:pl-12 lg:pr-px" : "lg:pl-16 lg:pr-4"} overflow-x-hidden transition-all duration-300`}
          >
            {dashLoading || activeSubsLoading ? (
              <div className="flex items-center justify-center h-screen">
                <PageLoader />
              </div>
            ) : (
              <>
                {!activeMonth && (
                  <>
                    <div className="z-9999 backdrop-blur fixed inset-0 w-screen h-screen rounded-2xl overflow-x-hidden flex items-center flex-col">
                      <nav className="flex justify-between items-center py-5 sm:pt-5 pt-4 w-full px-5">
                        <NavigationBar />
                      </nav>
                      {openPopup ? (
                        <FreeSubsConfirm
                          setOpenPopup={setOpenPopup}
                          handleSubscribe={() =>
                            handleSubscribe(plansList?.[0]?._id, 0)
                          }
                          loading={freeTrialLoading}
                        />
                      ) : (
                        <SubsPlans
                          showFree={showFree}
                          plansList={plansList}
                          setOpenPopup={setOpenPopup}
                          handleSubscribe={handleSubscribe}
                          loading={freeTrialLoading}
                        />
                      )}
                    </div>
                  </>
                )}

                {/* extent plan popup */}
                <Popup open={openPlan} setOpen={setOpenPlan} heading="Plan">
                  <p className="text-3xl my-3 font-semibold text-center">
                    Select your Plan
                  </p>
                  <p className="mb-8 text-center">
                    To activate, please choose any active plan from the
                    following.
                  </p>
                  <div
                    className={`flex overflow-x-auto hide-scrollbar gap-3 ${showFree ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3" : "grid-cols-1"}`}
                  >
                    {plansList.map((plan, i) => (
                      <div
                        key={i}
                        className="glass-card p-2 rounded-lg text-center"
                      >
                        <h3>{formattedText(plan?.planName)}</h3>
                        <p style={{ fontSize: "22px", margin: "10px 0" }}>
                          ₹{plan?.amount}
                        </p>
                        <p className="text-gray-400 text-[14px] mb-3.75 w-55">
                          {plan?.description}
                        </p>
                        <button
                          onClick={() => {
                            handleSubscribe(plan?._id, Number(plan?.amount));
                          }}
                          className={`mr-2.5 py-2 px-5 text-sm rounded-md border-none cursor-pointer bg-darkSuccess light:bg-lightSuccess text-black`}
                        >
                          Subscribe
                        </button>
                      </div>
                    ))}
                  </div>
                </Popup>
                {isMobile ? (
                  <>
                    <div className="relative w-full sm:hidden">
                      {/* Selected page */}
                      <button
                        type="button"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        className=" flex w-full items-center justify-between rounded-xl border border-white/10 bg-black/20 px-3.5 py-3 backdrop-blur-xl light:border-black/10 light:bg-lightCard "
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-sm text-indigo-400">
                            {menuIcons[activeTab]}
                          </span>

                          <span className="text-[13px] font-medium">
                            {activeMenu?.label}
                          </span>
                        </div>

                        <FiChevronDown
                          className={`text-gray-400 transition-transform duration-200 ${
                            mobileMenuOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {/* Dropdown */}
                      {mobileMenuOpen && (
                        <div className=" absolute left-0 top-[calc(100%+6px)] z-50 w-full overflow-hidden rounded-xl border border-white/10 bg-black p-1.5 shadow-xl light:border-black/10 light:bg-lightCard ">
                          {MASTER_MENU.map((tab) => {
                            const isActive = activeTab === tab.key;

                            return (
                              <button
                                key={tab.key}
                                type="button"
                                onClick={() => {
                                  setActiveTab(tab.key);
                                  setMobileMenuOpen(false);
                                  navigate(tab.url);
                                }}
                                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[12px] transition ${isActive ? "bg-indigo-500/10 text-indigo-400" : "text-gray-400 hover:bg-white/5 hover:text-white light:hover:bg-black/5 light:hover:text-black"}`}
                              >
                                <span
                                  className={`text-[15px] ${
                                    isActive
                                      ? "text-indigo-400"
                                      : "text-gray-500"
                                  }`}
                                >
                                  {menuIcons[tab.key]}
                                </span>

                                <span className="font-medium">{tab.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex w-full items-center justify-center sm:mt-4 lg:hidden">
                      <div className=" relative flex w-full sm:w-fit items-center gap-1 overflow-x-auto hide-scrollbar rounded-2xl border border-white/8 bg-black/20 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] backdrop-blur-xl ">
                        {MASTER_MENU.map((tab) => {
                          const isActive = activeTab === tab.key;

                          return (
                            <button
                              key={tab.key}
                              onClick={() => {
                                setActiveTab(tab.key);
                                navigate(tab.url);
                              }}
                              className={`${isActive && "bg-indigo-500"} relative z-0 flex-1 sm:flex-none whitespace-nowrap rounded-xl px-3 sm:px-5 py-2.5 text-[13px] font-medium transition-colors duration-300 ${isActive ? "text-white" : "text-gray-500 dark:text-gray-400 hover:text-gray-200 light:hover:text-gray-700"} `}
                            >
                              <span className="relative">{tab.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}

                {activeTab === "track" && (
                  <TrackMainComponent
                    dashboardData={dashboardData}
                    activeMonth={activeMonth}
                  />
                )}
                {activeTab === "analysis" && (
                  <AnalysisMainComponent monthDashID={dashboardData?._id} />
                )}
                {activeTab === "calandar" && <CalandarMainComponent />}
                {activeTab === "history" && (
                  <HistoryMainComponent monthDashID={dashboardData?._id} />
                )}
                {activeTab === "roadmap" && <RoadmapMainComponent />}
                {activeTab === "plan" && <PlanMainComponent />}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Dashboard;
