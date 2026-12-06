
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  Clock3,
  FileText,
  GraduationCap,
  Mic2,
  RefreshCw,
  Sparkles,
  Target,
  Video,
  Zap,
  AlertCircle,
} from "lucide-react";
import { apiRequest } from "../services/api";

const interviewTypes = [
  {
    id: "Technical",
    title: "Technical",
    description: "Test your technical knowledge and problem-solving.",
    icon: GraduationCap,
  },
  {
    id: "HR",
    title: "HR Interview",
    description: "Practice communication and behavioral questions.",
    icon: BriefcaseBusiness,
  },
  {
    id: "Behavioral",
    title: "Behavioral",
    description: "Demonstrate your experience through real examples.",
    icon: Target,
  },
  {
    id: "Mixed",
    title: "Mixed Interview",
    description: "Experience a complete interview simulation.",
    icon: Sparkles,
  },
];

const difficulties = ["Beginner", "Intermediate", "Advanced"];
const durations = [15, 30, 45];

const popularRoles = [
  "Java Developer",
  "Full Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "AI/ML Engineer",
  "Data Analyst",
  "Software Engineer",
  "DevOps Engineer",
];

export default function InterviewSetupPage({ onStartInterview }) {
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [customRole, setCustomRole] = useState("");
  const [interviewType, setInterviewType] = useState("Mixed");
  const [difficulty, setDifficulty] = useState("Intermediate");
  const [duration, setDuration] = useState(30);

  const [loadingResumes, setLoadingResumes] = useState(true);
  const [resumeError, setResumeError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadResumes();
  }, []);

  async function loadResumes() {
    setLoadingResumes(true);
    setResumeError("");

    try {
      const response = await apiRequest("/api/resumes");
      const data = await response.json();
      const resumeList = Array.isArray(data) ? data : [];

      setResumes(resumeList);

      const defaultResume = resumeList.find(
        (resume) => resume.isDefault
      );

      if (defaultResume) {
        setSelectedResume(String(defaultResume.id));
      } else if (resumeList.length > 0) {
        setSelectedResume(String(resumeList[0].id));
      }
    } catch (error) {
      setResumeError(
        error.message || "Unable to load your resumes."
      );
    } finally {
      setLoadingResumes(false);
    }
  }

  const activeRole = jobRole === "Other" ? customRole.trim() : jobRole;

  async function handleStartInterview() {
    setMessage("");

    if (!selectedResume) {
      setMessage("Please select a resume before continuing.");
      return;
    }

    if (!activeRole) {
      setMessage("Please select or enter your target job role.");
      return;
    }

    if (typeof onStartInterview !== "function") {
      setMessage("Interview Room navigation is not connected yet.");
      return;
    }

    setSubmitting(true);

    const configuration = {
      resumeId: Number(selectedResume),
      resumeTitle:
        selectedResumeData?.title ||
        selectedResumeData?.originalFilename ||
        "Selected resume",
      jobRole: activeRole,
      interviewType,
      difficulty,
      duration,
    };

    try {
      // apiRequest automatically attaches the Firebase ID token.
      const response = await apiRequest("/api/interviews/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeId: configuration.resumeId,
          jobRole: configuration.jobRole,
          interviewType: configuration.interviewType,
          difficulty: configuration.difficulty,
          durationMinutes: configuration.duration,
        }),
      });

      let data = {};
      try {
        data = await response.json();
      } catch {
        // The backend may return an empty response for an error.
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            data.error ||
            `Unable to create interview session (HTTP ${response.status}).`
        );
      }

      if (data.sessionId == null) {
        throw new Error(
          "The backend did not return a sessionId. Please check the start endpoint response."
        );
      }

      const interviewSetup = {
        ...configuration,
        sessionId: data.sessionId,
      };

      sessionStorage.setItem(
        "prepzo_interview_setup",
        JSON.stringify(interviewSetup)
      );

      onStartInterview(interviewSetup);
    } catch (error) {
      console.error("Starting interview failed:", error);
      setMessage(error.message || "Unable to start your interview.");
    } finally {
      setSubmitting(false);
    }
  }

  const selectedResumeData = resumes.find(
    (resume) => String(resume.id) === selectedResume
  );

  return (
    <div className="min-h-screen bg-[#f7f9fd] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8"
        >
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
            <Sparkles size={14} />
            AI POWERED MOCK INTERVIEW
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Prepare for your next
            <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
              {" "}big opportunity.
            </span>
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Customize your interview experience. Meet your AI interviewer,
            practice naturally and build the confidence to succeed.
          </p>
        </motion.div>

        {/* Main grid */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_340px]">

          {/* Configuration */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-6"
          >

            {/* Resume selection */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <FileText size={21} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">
                    Select your resume
                  </h2>
                  <p className="text-xs text-slate-500">
                    Your AI interviewer will use this as interview context.
                  </p>
                </div>
              </div>

              {loadingResumes ? (
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
                  <RefreshCw size={17} className="animate-spin" />
                  Loading your resumes...
                </div>
              ) : resumeError ? (
                <div className="rounded-xl border border-red-100 bg-red-50 p-4">
                  <div className="flex items-center gap-2 text-sm text-red-600">
                    <AlertCircle size={17} />
                    {resumeError}
                  </div>
                  <button
                    onClick={loadResumes}
                    className="mt-3 text-sm font-semibold text-blue-600"
                  >
                    Try again
                  </button>
                </div>
              ) : resumes.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                  <FileText className="mx-auto mb-3 text-slate-400" size={30} />
                  <p className="font-semibold text-slate-800">
                    No resumes found
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Upload a resume in My Resumes before starting an interview.
                  </p>
                </div>
              ) : (
                <div className="relative">
                  <select
                    value={selectedResume}
                    onChange={(e) => setSelectedResume(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 pr-11 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
                  >
                    {resumes.map((resume) => (
                      <option key={resume.id} value={String(resume.id)}>
                        {resume.title || resume.originalFilename}
                        {resume.isDefault ? " (Default)" : ""}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={18}
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  {selectedResumeData && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-emerald-600">
                      <Check size={15} />
                      Selected: {selectedResumeData.title || selectedResumeData.originalFilename}
                      {selectedResumeData.isDefault && " · Default resume"}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Job role */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
                  <BriefcaseBusiness size={21} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">
                    Target job role
                  </h2>
                  <p className="text-xs text-slate-500">
                    What position are you preparing for?
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {popularRoles.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      setJobRole(role);
                      setCustomRole("");
                    }}
                    className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                      jobRole === role
                        ? "border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-100"
                        : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50/50"
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      {role}
                      {jobRole === role && <Check size={16} />}
                    </span>
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    setJobRole("Other");
                  }}
                  className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                    jobRole === "Other"
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-slate-200 text-slate-600 hover:border-blue-300"
                  }`}
                >
                  + Enter another role
                </button>
              </div>

              {jobRole === "Other" && (
                <input
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  placeholder="Enter your target job role..."
                  className="mt-4 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                />
              )}
            </section>

            {/* Interview type */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <Target size={21} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">
                    Interview type
                  </h2>
                  <p className="text-xs text-slate-500">
                    Choose the interview format you want to practice.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {interviewTypes.map((type) => {
                  const Icon = type.icon;
                  const active = interviewType === type.id;

                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setInterviewType(type.id)}
                      className={`rounded-xl border p-4 text-left transition ${
                        active
                          ? "border-blue-500 bg-blue-50/70 ring-2 ring-blue-100"
                          : "border-slate-200 hover:border-blue-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                          active ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"
                        }`}>
                          <Icon size={19} />
                        </div>
                        {active && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white">
                            <Check size={13} />
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {type.title}
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        {type.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Difficulty */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Zap size={21} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">
                    Difficulty level
                  </h2>
                  <p className="text-xs text-slate-500">
                    Choose your desired challenge.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {difficulties.map((level) => (
                  <button
                    key={level}
                    onClick={() => setDifficulty(level)}
                    className={`rounded-xl border px-2 py-3 text-xs font-semibold transition sm:text-sm ${
                      difficulty === level
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-slate-200 text-slate-500 hover:border-blue-200"
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </section>

            {/* Duration */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Clock3 size={21} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">
                    Interview duration
                  </h2>
                  <p className="text-xs text-slate-500">
                    How much time would you like to spend?
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {durations.map((minutes) => (
                  <button
                    key={minutes}
                    onClick={() => setDuration(minutes)}
                    className={`rounded-xl border p-4 text-center transition ${
                      duration === minutes
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-slate-200 text-slate-600 hover:border-blue-200"
                    }`}
                  >
                    <div className="text-xl font-bold">{minutes}</div>
                    <div className="mt-1 text-xs">Minutes</div>
                  </button>
                ))}
              </div>
            </section>

            {/* Start */}
            <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 p-5 shadow-lg shadow-blue-200 sm:p-7">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-white">
                  <h2 className="text-lg font-bold">
                    Ready to meet your interviewer?
                  </h2>
                  <p className="mt-1 text-sm text-blue-100">
                    Your personalized interview experience awaits.
                  </p>
                </div>

                <button
                  onClick={handleStartInterview}
                  disabled={
                    submitting ||
                    loadingResumes ||
                    resumes.length === 0
                  }
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-700 shadow-md transition hover:-translate-y-0.5 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Preparing..." : "Start Interview"}
                  {!submitting && <ArrowRight size={17} />}
                </button>
              </div>

              {message && (
                <div className="mt-4 rounded-xl bg-white/15 px-4 py-3 text-sm leading-6 text-white">
                  {message}
                </div>
              )}
            </div>
          </motion.div>

          {/* Right information panel */}
          <motion.aside
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-5 lg:sticky lg:top-6"
          >
            {/* AI interviewer preview */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-slate-800">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(59,130,246,0.35),transparent_65%)]" />

                <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-2xl backdrop-blur-sm">
                  <Video size={38} className="text-white" />
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                  <div className="rounded-full border border-white/20 bg-black/25 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
                    <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-400" />
                    AI Interviewer Preview
                  </div>
                  <div className="rounded-full bg-white/15 p-2 text-white backdrop-blur">
                    <Mic2 size={16} />
                  </div>
                </div>
              </div>

              <div className="p-5">
                <div className="mb-2 flex items-center gap-2">
                  <Sparkles size={17} className="text-blue-600" />
                  <h3 className="font-bold text-slate-900">
                    Meet your AI interviewer
                  </h3>
                </div>
                <p className="text-sm leading-6 text-slate-500">
                  Practice with a photorealistic AI interviewer designed
                  for natural, face-to-face interview simulations.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {["Natural voice", "Lip sync", "Live interaction"].map((item) => (
                    <span
                      key={item}
                      className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700"
                    >
                      {item}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-xs text-slate-400">
                  Live avatar preview will be connected in the interview room.
                </p>
              </div>
            </div>

            {/* How it works */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-5 font-bold text-slate-900">
                How it works
              </h3>

              <div className="space-y-5">
                {[
                  {
                    number: "01",
                    title: "Personalized questions",
                    description: "Questions based on your resume and target role.",
                  },
                  {
                    number: "02",
                    title: "Real-time conversation",
                    description: "Interact naturally with your AI interviewer.",
                  },
                  {
                    number: "03",
                    title: "Detailed feedback",
                    description: "Get insights into your answers and performance.",
                  },
                ].map((item) => (
                  <div key={item.number} className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xs font-bold text-blue-700">
                      {item.number}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-800">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.aside>
        </div>
      </div>
    </div>
  );
}
