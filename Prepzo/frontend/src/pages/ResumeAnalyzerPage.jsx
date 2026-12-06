
import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Sparkles,
  Search,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Target,
  TrendingUp,
  Lightbulb,
  ArrowRight,
  RefreshCw,
  ShieldCheck,
  Award,
  Zap,
  XCircle,
} from "lucide-react";

import { apiRequest } from "../services/api";

const getScoreColor = (score) => {
  if (score >= 80) return "text-emerald-600";
  if (score >= 65) return "text-blue-600";
  if (score >= 45) return "text-amber-600";
  return "text-red-500";
};

const getScoreBackground = (score) => {
  if (score >= 80) return "bg-emerald-500";
  if (score >= 65) return "bg-blue-500";
  if (score >= 45) return "bg-amber-500";
  return "bg-red-500";
};

export default function ResumeAnalyzerPage({ onAnalysisComplete }) {
  const [resumes, setResumes] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [analysis, setAnalysis] = useState(null);

  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchResumes = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiRequest("/api/resumes");
      const data = await response.json();

      setResumes(data);

      if (data.length > 0) {
        setSelectedId((previous) => {
          const stillExists = data.some(
            (resume) => String(resume.id) === String(previous)
          );

          if (stillExists) return previous;

          const defaultResume = data.find(
            (resume) => resume.isDefault
          );

          return String(defaultResume?.id ?? data[0].id);
        });
      } else {
        setSelectedId("");
      }
    } catch (err) {
      setError(err.message || "Unable to load your resumes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const selectedResume = resumes.find(
    (resume) => String(resume.id) === String(selectedId)
  );

  const handleAnalyze = async (forceReanalysis = false) => {
    if (!selectedId) {
      setError("Please select a resume first.");
      return;
    }

    setAnalyzing(true);
    setError("");
    setSuccess("");

    try {
      const endpoint =
        `/api/resumes/${selectedId}/analyze` +
        (forceReanalysis ? "?forceReanalysis=true" : "");

      const response = await apiRequest(endpoint, {
        method: "POST",
      });

      const result = await response.json();

      setAnalysis(result);

      // Notify the dashboard immediately after a successful saved analysis.
      onAnalysisComplete?.(result);

      // Refresh resume metadata so its saved ATS score/timestamp stay current.
      await fetchResumes();

      setSuccess(
        forceReanalysis
          ? "Your resume has been re-analyzed successfully."
          : "Your ATS analysis is ready."
      );
    } catch (err) {
      setError(err.message || "ATS analysis failed. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleResumeChange = (id) => {
    setSelectedId(id);
    setAnalysis(null);
    setError("");
    setSuccess("");
  };

  return (
    <div className="space-y-7 pb-10">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold text-blue-600">
            <Sparkles size={15} />
            AI-POWERED RESUME INTELLIGENCE
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Resume Analyzer
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Discover how ATS-friendly your resume is. Get intelligent
            insights, identify missing keywords and improve your
            chances of getting shortlisted.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-600">
          <ShieldCheck size={15} />
          AI-Powered Analysis
        </div>
      </div>

      {/* Feedback */}
      <AnimatePresence>
        {(error || success) && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`flex items-start gap-3 rounded-xl border p-4 ${
              error
                ? "border-red-100 bg-red-50 text-red-700"
                : "border-emerald-100 bg-emerald-50 text-emerald-700"
            }`}
          >
            {error ? (
              <AlertCircle size={19} className="shrink-0" />
            ) : (
              <CheckCircle2 size={19} className="shrink-0" />
            )}

            <p className="flex-1 text-sm font-medium">
              {error || success}
            </p>

            <button
              onClick={() => {
                setError("");
                setSuccess("");
              }}
              aria-label="Dismiss message"
            >
              <XCircle size={17} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Resume selection */}
      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FileText size={22} />
            </div>

            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Select your resume
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Choose a PDF from your resume library.
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {loading ? (
            <div className="flex min-h-[120px] items-center justify-center gap-3">
              <LoaderCircle className="animate-spin text-blue-600" size={23} />
              <span className="text-sm text-slate-500">
                Loading your resumes...
              </span>
            </div>
          ) : resumes.length === 0 ? (
            <div className="py-8 text-center">
              <FileText size={35} className="mx-auto text-slate-300" />

              <h3 className="mt-3 font-bold text-slate-800">
                No resumes found
              </h3>

              <p className="mt-2 text-xs text-slate-500">
                Upload a PDF resume from the My Resumes section first.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {resumes.map((resume) => {
                  const selected =
                    String(selectedId) === String(resume.id);

                  return (
                    <button
                      key={resume.id}
                      onClick={() => handleResumeChange(String(resume.id))}
                      className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                        selected
                          ? "border-blue-400 bg-blue-50/60 ring-2 ring-blue-100"
                          : "border-slate-200 hover:border-blue-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                        <FileText size={21} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-800">
                          {resume.title}
                        </p>

                        <p className="mt-1 truncate text-[11px] text-slate-500">
                          {resume.originalFilename}
                        </p>

                        {resume.isDefault && (
                          <span className="mt-1 inline-block text-[10px] font-bold text-amber-600">
                            DEFAULT RESUME
                          </span>
                        )}
                      </div>

                      <div
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-300"
                        }`}
                      >
                        {selected && <CheckCircle2 size={14} />}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl bg-slate-50 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Selected document
                  </p>

                  <p className="mt-1 truncate text-sm font-bold text-slate-800">
                    {selectedResume?.title}
                  </p>
                </div>

                <button
                  onClick={() => handleAnalyze(false)}
                  disabled={!selectedId || analyzing}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:-translate-y-0.5 hover:shadow-blue-200 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {analyzing ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles size={17} />
                      Analyze Resume
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Analysis results */}
      <AnimatePresence mode="wait">
        {analysis && (
          <motion.div
            key={analysis.resumeId}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.35 }}
            className="space-y-6"
          >

            {/* Overall score */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#174fce] via-blue-600 to-cyan-500 p-6 text-white shadow-lg shadow-blue-100 sm:p-8">
              <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[30px] border-white/10" />
              <div className="pointer-events-none absolute -bottom-36 right-48 h-64 w-64 rounded-full border-[25px] border-white/10" />

              <div className="relative z-10 flex flex-col justify-between gap-7 md:flex-row md:items-center">
                <div className="max-w-xl">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-[11px] font-semibold">
                    <Award size={14} />
                    YOUR ATS PERFORMANCE REPORT
                  </div>

                  <h2 className="mt-5 text-2xl font-extrabold sm:text-3xl">
                    Your resume is looking strong!
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-blue-50">
                    {analysis.summary}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-white/20 px-3 py-1.5 text-xs font-bold">
                      {analysis.scoreLabel}
                    </span>

                    <span className="text-xs text-blue-100">
                      Analyzed on{" "}
                      {analysis.analyzedAt
                        ? new Date(analysis.analyzedAt).toLocaleDateString("en-IN")
                        : "Today"}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md">
                  <div className="relative flex h-36 w-36 items-center justify-center rounded-full border-[9px] border-white/25">
                    <svg
                      className="absolute inset-0 -rotate-90"
                      viewBox="0 0 144 144"
                    >
                      <circle
                        cx="72"
                        cy="72"
                        r="63"
                        fill="none"
                        stroke="white"
                        strokeOpacity="0.25"
                        strokeWidth="9"
                      />
                      <motion.circle
                        cx="72"
                        cy="72"
                        r="63"
                        fill="none"
                        stroke="white"
                        strokeWidth="9"
                        strokeLinecap="round"
                        strokeDasharray={395.84}
                        initial={{ strokeDashoffset: 395.84 }}
                        animate={{
                          strokeDashoffset:
                            395.84 * (1 - analysis.overallScore / 100),
                        }}
                        transition={{ duration: 1.2, ease: "easeOut" }}
                      />
                    </svg>

                    <div className="text-center">
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="text-4xl font-extrabold"
                      >
                        {analysis.overallScore}
                      </motion.p>

                      <p className="mt-1 text-[10px] font-semibold text-blue-100">
                        OUT OF 100
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm font-bold">
                    Overall ATS Score
                  </p>
                </div>
              </div>
            </section>

            {/* Score breakdown */}
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-6">
                <div className="flex items-center gap-2">
                  <Target size={19} className="text-blue-600" />
                  <h2 className="text-base font-extrabold text-slate-900">
                    ATS score breakdown
                  </h2>
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  Performance across eight resume evaluation categories.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {analysis.categoryScores?.map((category, index) => {
                  const percentage =
                    category.maxScore > 0
                      ? (category.score / category.maxScore) * 100
                      : 0;

                  return (
                    <motion.div
                      key={category.category}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.06 }}
                      className="rounded-xl border border-slate-100 p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-xs font-bold text-slate-800">
                          {category.category}
                        </h3>

                        <span className={`text-sm font-extrabold ${getScoreColor(percentage)}`}>
                          {category.score}/{category.maxScore}
                        </span>
                      </div>

                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{
                            duration: 0.8,
                            delay: index * 0.06,
                          }}
                          className={`h-full rounded-full ${getScoreBackground(percentage)}`}
                        />
                      </div>

                      <p className="mt-3 text-[11px] leading-5 text-slate-500">
                        {category.feedback}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </section>

            {/* Strengths and weaknesses */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

              <InsightCard
                title="Your strengths"
                subtitle="What makes your resume stand out"
                icon={TrendingUp}
                color="emerald"
                items={analysis.strengths}
              />

              <InsightCard
                title="Areas to improve"
                subtitle="Opportunities to strengthen your resume"
                icon={Target}
                color="amber"
                items={analysis.weaknesses}
              />

            </div>

            {/* Missing keywords */}
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <Search size={20} />
                </div>

                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Missing keywords
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Suggested terms to consider where relevant to your experience.
                  </p>
                </div>
              </div>

              {analysis.missingKeywords?.length > 0 ? (
                <div className="mt-5 flex flex-wrap gap-2">
                  {analysis.missingKeywords.map((keyword, index) => (
                    <span
                      key={`${keyword}-${index}`}
                      className="rounded-full border border-violet-100 bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700"
                    >
                      + {keyword}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-slate-500">
                  No missing keywords were identified.
                </p>
              )}
            </section>

            {/* Recommendations */}
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Lightbulb size={20} />
                </div>

                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    AI recommendations
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Actionable suggestions to improve your resume.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {analysis.recommendations?.map((recommendation, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 rounded-xl bg-slate-50 p-4"
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-extrabold text-blue-600 shadow-sm">
                      {index + 1}
                    </div>

                    <p className="text-xs leading-6 text-slate-600">
                      {recommendation}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Reanalyze */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50/60 p-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                  <Zap size={21} />
                </div>

                <div>
                  <h3 className="text-sm font-extrabold text-slate-800">
                    Updated your resume?
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Run a fresh analysis to see your latest score.
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleAnalyze(true)}
                disabled={analyzing}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {analyzing ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <RefreshCw size={15} />
                )}

                Re-analyze Resume
              </button>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* Initial state */}
      {!analysis && !loading && resumes.length > 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-100">
            <Sparkles size={27} />
          </div>

          <h3 className="mt-5 text-lg font-extrabold text-slate-900">
            Ready to discover your ATS score?
          </h3>

          <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-slate-500">
            Select a resume above and let Prepzo AI evaluate its structure,
            skills, experience, keywords and ATS readability.
          </p>
        </div>
      )}

      {/* Refresh resumes */}
      <div className="flex justify-end">
        <button
          onClick={fetchResumes}
          disabled={loading || analyzing}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-blue-600 disabled:opacity-50"
        >
          <RefreshCw size={14} />
          Refresh resume list
        </button>
      </div>

    </div>
  );
}

function InsightCard({ title, subtitle, icon: Icon, color, items }) {
  const styles = {
    emerald: {
      icon: "bg-emerald-50 text-emerald-600",
      item: "bg-emerald-50/50",
      bullet: "text-emerald-500",
    },
    amber: {
      icon: "bg-amber-50 text-amber-600",
      item: "bg-amber-50/50",
      bullet: "text-amber-500",
    },
  };

  const style = styles[color];

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${style.icon}`}>
          <Icon size={20} />
        </div>

        <div>
          <h2 className="text-base font-extrabold text-slate-900">
            {title}
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {items?.length > 0 ? (
          items.map((item, index) => (
            <div
              key={index}
              className={`flex items-start gap-3 rounded-xl p-3 ${style.item}`}
            >
              <CheckCircle2
                size={17}
                className={`mt-0.5 shrink-0 ${style.bullet}`}
              />

              <p className="text-xs leading-5 text-slate-600">
                {item}
              </p>
            </div>
          ))
        ) : (
          <p className="text-xs text-slate-400">
            No information available.
          </p>
        )}
      </div>
    </section>
  );
}
