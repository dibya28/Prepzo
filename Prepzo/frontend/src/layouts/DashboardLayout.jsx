
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import {
  BrainCircuit,
  LayoutDashboard,
  Video,
  FileText,
  History,
  BookOpen,
  Bookmark,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Menu,
  X,
  Search,
  Bell,
  LogOut,
  UserRound,
  Sparkles,
  ArrowUpRight,
  Plus,
  Mic,
  Target,
  Clock3,
  GraduationCap,
  FolderOpen,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import MyProfilePage from "../pages/MyProfilePage";
import ResumeManagementPage from "../pages/ResumeManagementPage";
import InterviewSetupPage from "../pages/InterviewSetupPage";
import InterviewRoomPage from "../pages/InterviewRoomPage";
import ResumeAnalyzerPage from "../pages/ResumeAnalyzerPage";

const navigationItems = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "AI Mock Interview", icon: Video },
  { label: "Resume Analyzer", icon: FileText },
  { label: "My Resumes", icon: FolderOpen },
  { label: "Interview History", icon: History },
  { label: "Learning Hub", icon: BookOpen },
  { label: "Saved Questions", icon: Bookmark },
];

export default function DashboardLayout() {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("Overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [resumeAtsScore, setResumeAtsScore] = useState(null);
  const [resumeScoreLoading, setResumeScoreLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchDashboard = async () => {
      try {
        const response = await apiRequest("/api/interviews/dashboard");
        const data = await response.json();

        if (isMounted) {
          setDashboardData(data);
        }
      } catch (error) {
        console.error("Failed to load dashboard:", error);
      } finally {
        if (isMounted) {
          setDashboardLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  // Refresh the latest saved ATS score whenever the Overview is opened.
  // This only reads saved resume data; it does not trigger a new AI analysis.
  useEffect(() => {
    if (activeSection !== "Overview") {
      return;
    }

    let isMounted = true;

    const fetchLatestResumeScore = async () => {
      setResumeScoreLoading(true);

      try {
        const response = await apiRequest("/api/resumes");
        const resumes = await response.json();

        const analyzedResumes = (Array.isArray(resumes) ? resumes : [])
          .filter(
            (resume) =>
              resume.atsScore !== null &&
              resume.atsScore !== undefined &&
              resume.atsAnalyzedAt
          )
          .sort((a, b) => {
            const dateA = new Date(a.atsAnalyzedAt).getTime();
            const dateB = new Date(b.atsAnalyzedAt).getTime();
            return dateB - dateA;
          });

        if (isMounted) {
          setResumeAtsScore(
            analyzedResumes.length > 0
              ? Number(analyzedResumes[0].atsScore)
              : null
          );
        }
      } catch (error) {
        console.error("Failed to load resume ATS score:", error);
      } finally {
        if (isMounted) {
          setResumeScoreLoading(false);
        }
      }
    };

    fetchLatestResumeScore();

    return () => {
      isMounted = false;
    };
  }, [activeSection]);

  const userName =
    currentUser?.displayName ||
    currentUser?.email?.split("@")[0] ||
    "Student";

  const userEmail = currentUser?.email || "";
  const googleProvider = currentUser?.providerData?.find(
    (provider) => provider.providerId === "google.com"
  );
  const photoURL = currentUser?.photoURL || googleProvider?.photoURL || "";

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const selectSection = (section) => {
    setActiveSection(section);
    setMobileOpen(false);
    setProfileOpen(false);
  };

  const SidebarContent = ({ mobile = false }) => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-[76px] items-center justify-between border-b border-slate-100 px-5">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-200">
            <BrainCircuit size={23} />
          </div>

          {(!collapsed || mobile) && (
            <span className="whitespace-nowrap text-[23px] font-extrabold tracking-tight text-slate-900">
              Prepzo<span className="text-blue-600">.</span>
            </span>
          )}
        </div>

        {!mobile && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-blue-50 hover:text-blue-600 lg:flex"
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <ChevronRight size={19} />
            ) : (
              <ChevronLeft size={19} />
            )}
          </button>
        )}

        {mobile && (
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-7">
        {(!collapsed || mobile) && (
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Workspace
          </p>
        )}

        <nav className="space-y-1.5">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.label;

            return (
              <button
                key={item.label}
                onClick={() => selectSection(item.label)}
                title={collapsed && !mobile ? item.label : ""}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-all duration-200 ${
                  active
                    ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-200"
                    : "text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                }`}
              >
                <Icon
                  size={19}
                  className="shrink-0"
                />

                {(!collapsed || mobile) && (
                  <span className="whitespace-nowrap text-[13px] font-semibold">
                    {item.label}
                  </span>
                )}

                {active && (!collapsed || mobile) && (
                  <div className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="my-7 border-t border-slate-100" />

        {(!collapsed || mobile) && (
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Preferences
          </p>
        )}

        <button
          onClick={() => selectSection("Settings")}
          title={collapsed && !mobile ? "Settings" : ""}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 transition ${
            activeSection === "Settings"
              ? "bg-blue-50 text-blue-600"
              : "text-slate-500 hover:bg-blue-50 hover:text-blue-600"
          }`}
        >
          <Settings size={19} className="shrink-0" />

          {(!collapsed || mobile) && (
            <span className="text-[13px] font-semibold">
              Settings
            </span>
          )}
        </button>
      </div>

      {/* Sidebar bottom card */}
      {(!collapsed || mobile) && (
        <div className="p-3">
          <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 p-4 text-white">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
              <Sparkles size={19} />
            </div>

            <p className="text-sm font-bold">
              Your next opportunity awaits.
            </p>

            <p className="mt-1 text-[11px] leading-5 text-blue-50">
              Build confidence with consistent preparation.
            </p>

            <button
              onClick={() => selectSection("AI Mock Interview")}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-white py-2.5 text-xs font-bold text-blue-700 transition hover:bg-blue-50"
            >
              Start preparing
              <ArrowUpRight size={14} />
            </button>
          </div>

          <p className="mt-4 text-center text-[10px] text-slate-400">
            © {new Date().getFullYear()} Prepzo
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f7f9fd] text-slate-800">

      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 82 : 258 }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className="fixed inset-y-0 left-0 z-30 hidden border-r border-slate-100 bg-white lg:block"
      >
        <SidebarContent />
      </motion.aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-slate-950/30 backdrop-blur-sm lg:hidden"
            />

            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] bg-white shadow-2xl lg:hidden"
            >
              <SidebarContent mobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main area */}
      <motion.div
        animate={{ marginLeft: collapsed ? 82 : 258 }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className="hidden min-h-screen w-full flex-1 lg:block"
      >
        <DashboardMain
          userName={userName}
          userEmail={userEmail}
          photoURL={photoURL}
          initials={initials}
          activeSection={activeSection}
          profileOpen={profileOpen}
          setProfileOpen={setProfileOpen}
          notificationsOpen={notificationsOpen}
          setNotificationsOpen={setNotificationsOpen}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          handleLogout={handleLogout}
          selectSection={selectSection}
          dashboardData={dashboardData}
          dashboardLoading={dashboardLoading}
          resumeAtsScore={resumeAtsScore}
          resumeScoreLoading={resumeScoreLoading}
          setResumeAtsScore={setResumeAtsScore}
        />
      </motion.div>

      {/* Mobile Main area */}
      <div className="min-h-screen w-full lg:hidden">
        <DashboardMain
          mobile
          userName={userName}
          userEmail={userEmail}
          photoURL={photoURL}
          initials={initials}
          activeSection={activeSection}
          profileOpen={profileOpen}
          setProfileOpen={setProfileOpen}
          notificationsOpen={notificationsOpen}
          setNotificationsOpen={setNotificationsOpen}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          handleLogout={handleLogout}
          selectSection={selectSection}
          dashboardData={dashboardData}
          dashboardLoading={dashboardLoading}
          resumeAtsScore={resumeAtsScore}
          resumeScoreLoading={resumeScoreLoading}
          setResumeAtsScore={setResumeAtsScore}
          setMobileOpen={setMobileOpen}
        />
      </div>
    </div>
  );
}

function DashboardMain({
  mobile = false,
  userName,
  userEmail,
  photoURL,
  initials,
  activeSection,
  profileOpen,
  setProfileOpen,
  notificationsOpen,
  setNotificationsOpen,
  searchQuery,
  setSearchQuery,
  handleLogout,
  selectSection,
  setMobileOpen,
  dashboardData,
  dashboardLoading,
  resumeAtsScore,
  resumeScoreLoading,
  setResumeAtsScore,
}) {
  return (
    <>
      {/* Topbar */}
      <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between gap-3 border-b border-slate-100 bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">

        <div className="flex min-w-0 items-center gap-3">
          {mobile && (
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-blue-600"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
          )}

          <div className="hidden min-w-0 sm:block">
            <p className="text-[11px] font-medium text-slate-400">
              Workspace
            </p>
            <h2 className="truncate text-sm font-bold text-slate-800">
              {activeSection}
            </h2>
          </div>
        </div>

        {/* Search */}
        <div className="relative hidden w-full max-w-[340px] md:block">
          <Search
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search anything..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-4 text-xs outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-50"
          />
        </div>

        {/* Right actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => {
                setNotificationsOpen(!notificationsOpen);
                setProfileOpen(false);
              }}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-100 text-slate-500 transition hover:border-blue-100 hover:bg-blue-50 hover:text-blue-600"
              aria-label="Notifications"
            >
              <Bell size={19} />
            </button>

            <AnimatePresence>
              {notificationsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute right-0 top-14 z-50 w-[280px] rounded-2xl border border-slate-100 bg-white p-4 shadow-xl"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-800">
                      Notifications
                    </h3>
                    <Bell size={16} className="text-blue-500" />
                  </div>

                  <div className="py-8 text-center">
                    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                      <Bell size={19} />
                    </div>
                    <p className="text-sm font-semibold text-slate-700">
                      You're all caught up!
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      No new notifications.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Profile */}
          <div className="relative">
            <button
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotificationsOpen(false);
              }}
              className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-50 sm:gap-3"
            >
              <UserAvatar
                photoURL={photoURL}
                initials={initials}
                name={userName}
                size="h-9 w-9"
              />

              <div className="hidden text-left sm:block">
                <p className="max-w-[115px] truncate text-xs font-bold text-slate-800">
                  {userName}
                </p>
                <p className="text-[10px] text-slate-400">
                  My Account
                </p>
              </div>

              <ChevronDown size={15} className="hidden text-slate-400 sm:block" />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute right-0 top-14 z-50 w-[260px] overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl"
                >
                  <div className="border-b border-slate-100 bg-slate-50/70 p-4">
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        photoURL={photoURL}
                        initials={initials}
                        name={userName}
                        size="h-11 w-11 text-sm"
                      />

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-800">
                          {userName}
                        </p>
                        <p className="truncate text-[11px] text-slate-400">
                          {userEmail}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-2">
                    <button
                      onClick={() => {
                        selectSection("My Profile");
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-slate-600 transition hover:bg-blue-50 hover:text-blue-600"
                    >
                      <UserRound size={17} />
                      My Profile
                    </button>

                    <button
                      onClick={() => {
                        selectSection("Settings");
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-slate-600 transition hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Settings size={17} />
                      Account Settings
                    </button>

                    <div className="my-2 border-t border-slate-100" />

                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-red-500 transition hover:bg-red-50"
                    >
                      <LogOut size={17} />
                      Sign out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

     {/* Page Content */}
        <main className="mx-auto max-w-[1600px] px-4 py-7 sm:px-7 lg:px-9 lg:py-9">

        {activeSection === "Overview" ? (
            <OverviewContent
              userName={userName}
              selectSection={selectSection}
              dashboardData={dashboardData}
              dashboardLoading={dashboardLoading}
              resumeAtsScore={resumeAtsScore}
              resumeScoreLoading={resumeScoreLoading}
            />
        ) : activeSection === "My Profile" ? (
            <MyProfilePage />
        ) : activeSection === "My Resumes" ? (
            <ResumeManagementPage />
        ) : activeSection === "Resume Analyzer" ? (
            <ResumeAnalyzerPage onAnalysisComplete={(result) => {
              if (result?.overallScore !== undefined && result?.overallScore !== null) {
                setResumeAtsScore(Number(result.overallScore));
              }
            }} />
        ): activeSection === "AI Mock Interview" ? (
            <InterviewSetupPage
              onStartInterview={() => selectSection("Interview Room")}
            />
        ) : activeSection === "Interview Room" ? (
            <InterviewRoomPage />
        ) : (
            <ComingSoon section={activeSection} />
        )}

        </main>
    </>
  );
}

function OverviewContent({
  userName,
  selectSection,
  dashboardData,
  dashboardLoading,
  resumeAtsScore,
  resumeScoreLoading,
}) {
  const firstName = userName.split(" ")[0];

  return (
    <div className="space-y-8">

      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-[26px] bg-gradient-to-r from-[#174fce] via-[#2563eb] to-[#06a6d4] p-6 text-white shadow-lg shadow-blue-100 sm:p-9">

        <div className="pointer-events-none absolute -right-16 -top-32 h-80 w-80 rounded-full border-[35px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-40 right-40 h-72 w-72 rounded-full border-[30px] border-white/10" />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-[11px] font-semibold text-blue-50 backdrop-blur">
            <Sparkles size={14} />
            Your AI-powered career workspace
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-[38px]">
            Welcome back, {firstName}!
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-6 text-blue-50 sm:text-[15px]">
            Your next opportunity starts with preparation.
            Practice, improve your skills, and move closer to
            your dream career with Prepzo.
          </p>

          <button
            onClick={() => selectSection("AI Mock Interview")}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-blue-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
          >
            Start a mock interview
            <ArrowUpRight size={16} />
          </button>
        </div>
      </section>

      {/* Section heading */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Your preparation overview
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Your career preparation at a glance.
            </p>
          </div>

          <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-500">
            All time
          </span>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            icon={Video}
            title="Interviews completed"
            value={
              dashboardLoading
                ? "..."
                : dashboardData?.completedInterviews ?? 0
                }
            description="Your practice sessions"
            iconBg="bg-blue-50"
            iconColor="text-blue-600"
          />

          <StatCard
            icon={Target}
            title="Average interview score"
            value={
                dashboardLoading
                  ? "..."
                  : dashboardData
                    ? `${Number(dashboardData.averageScore).toFixed(1)}/10`
                    : "—"
              }
            description="Your performance average"
            iconBg="bg-cyan-50"
            iconColor="text-cyan-600"
          />

          <StatCard
            icon={FileText}
            title="Resume ATS score"
            value={
              resumeScoreLoading
                ? "..."
                : resumeAtsScore !== null
                  ? `${resumeAtsScore}/100`
                  : "—"
            }
            description={
              resumeAtsScore !== null
                ? "View your latest resume analysis"
                : "Analyze your resume"
            }
            iconBg="bg-violet-50"
            iconColor="text-violet-600"
            onClick={() => selectSection("Resume Analyzer")}
          />

          <StatCard
            icon={Clock3}
            title="Preparation streak"
            value="—"
            description="Your learning consistency"
            iconBg="bg-amber-50"
            iconColor="text-amber-600"
          />

        </div>
      </section>

      {/* Quick actions */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-extrabold text-slate-900">
            Quick actions
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Jump straight into your preparation.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

          <QuickAction
            icon={Mic}
            title="AI Mock Interview"
            description="Practice realistic interviews with AI-powered questions and feedback."
            buttonText="Start interview"
            onClick={() => selectSection("AI Mock Interview")}
            gradient="from-blue-600 to-blue-500"
          />

          <QuickAction
            icon={FileText}
            title="Resume Analyzer"
            description="Discover your resume score, keyword gaps and improvement areas."
            buttonText="Analyze resume"
            onClick={() => selectSection("Resume Analyzer")}
            gradient="from-cyan-600 to-teal-500"
          />

          <QuickAction
            icon={GraduationCap}
            title="Learning Hub"
            description="Strengthen your technical knowledge and interview confidence."
            buttonText="Explore learning"
            onClick={() => selectSection("Learning Hub")}
            gradient="from-violet-600 to-indigo-500"
          />

        </div>
      </section>

      {/* Recent activity and preparation */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-3 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Recent activity
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Your latest preparation updates.
              </p>
            </div>

            <button
              onClick={() => selectSection("Interview History")}
              className="text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              View history
            </button>
          </div>

          <div className="flex min-h-[190px] flex-col items-center justify-center py-8 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <History size={25} />
            </div>

            <h3 className="text-sm font-bold text-slate-700">
              Your journey starts here
            </h3>

            <p className="mt-2 max-w-xs text-xs leading-5 text-slate-400">
              Your completed interviews and resume analyses will
              appear here.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-2 sm:p-6">
          <h2 className="text-base font-extrabold text-slate-900">
            Preparation goals
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Build a consistent preparation routine.
          </p>

          <div className="mt-7 space-y-5">

            <GoalItem
              icon={Video}
              title="Practice mock interviews"
              subtitle="Improve your interview confidence"
            />

            <GoalItem
              icon={FileText}
              title="Optimize your resume"
              subtitle="Make your resume job-ready"
            />

            <GoalItem
              icon={BookOpen}
              title="Strengthen your skills"
              subtitle="Keep learning every day"
            />

          </div>

          <button
            onClick={() => selectSection("Learning Hub")}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl border border-blue-100 bg-blue-50/60 py-3 text-xs font-bold text-blue-600 transition hover:bg-blue-100"
          >
            Explore your learning path
            <ArrowUpRight size={15} />
          </button>
        </div>

      </section>

    </div>
  );
}

function StatCard({
  icon: Icon,
  title,
  value,
  description,
  iconBg,
  iconColor,
  onClick,
}) {
  const cardContent = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}>
          <Icon size={21} />
        </div>

        <ArrowUpRight size={17} className="text-slate-300" />
      </div>

      <p className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-xs font-bold text-slate-700">
        {title}
      </p>

      <p className="mt-1 text-[10px] text-slate-400">
        {description}
      </p>
    </>
  );

  const cardClassName =
    "w-full rounded-2xl border border-slate-100 bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md";

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${cardClassName} cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2`}
        aria-label={`${title}: ${value}. Open Resume Analyzer.`}
      >
        {cardContent}
      </button>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
      {cardContent}
    </div>
  );
}

function QuickAction({
  icon: Icon,
  title,
  description,
  buttonText,
  onClick,
  gradient,
}) {
  return (
    <div className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-6">
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-white shadow-lg`}>
        <Icon size={21} />
      </div>

      <h3 className="mt-5 text-sm font-extrabold text-slate-900">
        {title}
      </h3>

      <p className="mt-2 min-h-[55px] text-xs leading-5 text-slate-400">
        {description}
      </p>

      <button
        onClick={onClick}
        className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-blue-600 transition group-hover:gap-3"
      >
        {buttonText}
        <ArrowUpRight size={15} />
      </button>
    </div>
  );
}

function GoalItem({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-bold text-slate-800">
          {title}
        </p>
        <p className="mt-1 text-[10px] text-slate-400">
          {subtitle}
        </p>
      </div>
    </div>
  );
}

function ComingSoon({ section }) {
  return (
    <div className="flex min-h-[65vh] items-center justify-center">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-100">
          <Sparkles size={28} />
        </div>

        <h1 className="mt-6 text-2xl font-extrabold text-slate-900">
          {section}
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          We're preparing this section of Prepzo.
          Your new career preparation experience is coming soon.
        </p>

        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-600">
          <Sparkles size={14} />
          Coming soon
        </div>
      </div>
    </div>
  );
}


// Displays the Google profile photo when available.
// Falls back to a branded initials avatar if the image is missing or fails to load.
function UserAvatar({ photoURL, initials, name, size = "h-9 w-9" }) {
  const [imageFailed, setImageFailed] = useState(false);

  if (!photoURL || imageFailed) {
    return (
      <div
        className={`${size} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 font-bold text-white`}
        aria-label={`${name} profile`}
        title={name}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={photoURL}
      alt={`${name} profile`}
      referrerPolicy="no-referrer"
      onError={() => setImageFailed(true)}
      className={`${size} shrink-0 rounded-full border border-blue-100 object-cover`}
    />
  );
}
