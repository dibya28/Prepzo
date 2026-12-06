
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  UserRound,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  BrainCircuit,
  Target,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(location.pathname !== "/signup");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("success");
  const [submitting, setSubmitting] = useState(false);
  const { signup, login, loginWithGoogle, resetPassword } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setNotice("");
  };

  const getFriendlyError = (error) => {
    const code = error?.code || "";

    const messages = {
      "auth/email-already-in-use": "An account with this email already exists. Try logging in instead.",
      "auth/invalid-email": "Please enter a valid email address.",
      "auth/weak-password": "Your password is too weak. Use at least 6 characters.",
      "auth/user-not-found": "No account was found with this email address.",
      "auth/wrong-password": "Incorrect email or password. Please try again.",
      "auth/invalid-credential": "Incorrect email or password. Please try again.",
      "auth/too-many-requests": "Too many attempts. Please wait a while and try again.",
      "auth/popup-closed-by-user": "Google sign-in was cancelled.",
      "auth/popup-blocked": "Your browser blocked the sign-in popup. Allow popups and try again.",
      "auth/network-request-failed": "Network error. Check your internet connection and try again.",
      "auth/unauthorized-domain": "This domain is not authorized in Firebase Authentication settings.",
    };

    return messages[code] || "Something went wrong. Please try again.";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setNotice("");

    if (!isLogin && formData.password !== formData.confirmPassword) {
      setNoticeType("error");
      setNotice("Passwords do not match. Please try again.");
      return;
    }

    try {
      setSubmitting(true);

      if (isLogin) {
        await login(formData.email.trim(), formData.password);
      } else {
        await signup(
          formData.name.trim(),
          formData.email.trim(),
          formData.password
        );
      }

      navigate("/dashboard", { replace: true });
    } catch (error) {
      setNoticeType("error");
      setNotice(getFriendlyError(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setNotice("");

    try {
      setSubmitting(true);
      await loginWithGoogle();
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setNoticeType("error");
      setNotice(getFriendlyError(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    const email = formData.email.trim();

    if (!email) {
      setNoticeType("error");
      setNotice("Enter your email address first. We'll send you a password reset link.");
      return;
    }

    try {
      setSubmitting(true);
      await resetPassword(email);
      setNoticeType("success");
      setNotice("If an account exists for this email, a password reset link has been sent. Check your inbox.");
    } catch (error) {
      setNoticeType("error");
      setNotice(getFriendlyError(error));
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    setIsLogin(location.pathname !== "/signup");
    setNotice("");
    setNoticeType("success");
  }, [location.pathname]);

  const switchMode = () => {
    navigate(isLogin ? "/signup" : "/login");
    setIsLogin(!isLogin);
    setNotice("");
    setNoticeType("success");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-[15px] text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f8fbff] px-5 py-6 md:px-10">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-blue-100/60 blur-[100px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-cyan-100/60 blur-[100px]" />

      {/* Header */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-200">
            <BrainCircuit size={23} />
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-slate-900">
            Prepzo<span className="text-blue-600">.</span>
          </span>
        </Link>

        <Link
          to="/"
          className="flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to home
        </Link>
      </header>

      {/* Main content */}
      <main className="relative z-10 mx-auto grid min-h-[calc(100vh-110px)] max-w-7xl items-center gap-12 py-12 lg:grid-cols-2 lg:gap-20">

        {/* Left section */}
        <motion.section
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="hidden lg:block"
        >
          <div className="max-w-xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm">
              <Sparkles size={16} />
              Your next opportunity starts here
            </div>

            <h1 className="text-5xl font-extrabold leading-[1.15] tracking-tight text-slate-900 xl:text-6xl">
              Prepare smarter.
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                Interview better.
              </span>
              <br />
              Achieve more.
            </h1>

            <p className="mt-7 max-w-lg text-lg leading-8 text-slate-500">
              Turn your preparation into confidence with AI-powered mock
              interviews, personalized feedback, and a smarter path to your
              dream career.
            </p>

            {/* Feature highlights */}
            <div className="mt-10 space-y-5">
              {[
                {
                  icon: BrainCircuit,
                  title: "AI-powered mock interviews",
                  description: "Practice with intelligent, adaptive questions.",
                },
                {
                  icon: Target,
                  title: "Personalized preparation",
                  description: "Focus on the skills that matter most.",
                },
                {
                  icon: TrendingUp,
                  title: "Track your improvement",
                  description: "Understand your strengths and work on gaps.",
                },
              ].map((item, index) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 + index * 0.12 }}
                    className="flex items-center gap-4"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-white text-blue-600 shadow-sm">
                      <Icon size={22} />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-800">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Bottom trust indicator */}
            <div className="mt-12 flex items-center gap-3 border-t border-slate-200 pt-7">
              <div className="flex -space-x-2">
                {["S", "A", "R", "P"].map((letter, index) => (
                  <div
                    key={index}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#f8fbff] bg-gradient-to-br from-blue-500 to-cyan-400 text-xs font-bold text-white"
                  >
                    {letter}
                  </div>
                ))}
              </div>
              <p className="text-sm text-slate-500">
                Built for ambitious minds and future professionals.
              </p>
            </div>
          </div>
        </motion.section>

        {/* Right section - Authentication card */}
        <motion.section
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mx-auto w-full max-w-[490px]"
        >
          <div className="rounded-[28px] border border-white bg-white/90 p-7 shadow-[0_25px_80px_-25px_rgba(37,99,235,0.18)] backdrop-blur-xl sm:p-10">

            {/* Form heading */}
            <div className="mb-8 text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-200">
                <Sparkles size={27} />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={isLogin ? "login-heading" : "signup-heading"}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                    {isLogin ? "Welcome back!" : "Create your account"}
                  </h2>

                  <p className="mt-2 text-[15px] text-slate-500">
                    {isLogin
                      ? "Sign in to continue your preparation."
                      : "Start your journey towards your dream career."}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Google sign-in */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={submitting}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-3.5 text-[15px] font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50/50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg viewBox="0 0 48 48" className="h-5 w-5">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 4)" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.72 5.99c4.51-4.17 7.07-10.31 7.07-17.64Z" />
                <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z" transform="translate(0 4)" />
                <path fill="#34A853" d="M24 48c6.47 0 11.9-2.13 15.87-5.81l-7.72-5.99c-2.14 1.45-4.88 2.3-8.15 2.3-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" transform="translate(0 -4)" />
              </svg>
              Continue with Google
            </button>

            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                or continue with email
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={isLogin ? "login-fields" : "signup-fields"}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  {!isLogin && (
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Full name
                      </label>
                      <div className="relative">
                        <UserRound
                          size={19}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Enter your full name"
                          className={inputClass}
                          required={!isLogin}
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Email address
                    </label>
                    <div className="relative">
                      <Mail
                        size={19}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        className={inputClass}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-sm font-semibold text-slate-700">
                        Password
                      </label>

                      {isLogin && (
                        <button
                          type="button"
                          onClick={handleForgotPassword}
                          disabled={submitting}
                          className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>

                    <div className="relative">
                      <LockKeyhole
                        size={19}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Enter your password"
                        className={`${inputClass} pr-12`}
                        required
                        minLength={6}
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                      </button>
                    </div>
                  </div>

                  {!isLogin && (
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Confirm password
                      </label>

                      <div className="relative">
                        <LockKeyhole
                          size={19}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          placeholder="Re-enter your password"
                          className={`${inputClass} pr-12`}
                          required={!isLogin}
                          minLength={6}
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                          aria-label="Toggle confirm password visibility"
                        >
                          {showConfirmPassword ? (
                            <EyeOff size={19} />
                          ) : (
                            <Eye size={19} />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {!isLogin && (
                <p className="text-xs leading-5 text-slate-500">
                  By creating an account, you agree to our Terms of Service and
                  Privacy Policy.
                </p>
              )}

              {notice && (
                <div
                  role="status"
                  className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm leading-5 ${
                    noticeType === "error"
                      ? "border-red-100 bg-red-50 text-red-700"
                      : "border-emerald-100 bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {noticeType === "error" ? (
                    <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  ) : (
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                  )}
                  {notice}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 py-4 text-[16px] font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? "Please wait..."
                  : isLogin
                    ? "Sign in to Prepzo"
                    : "Create account"}
                <ArrowRight
                  size={19}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>
            </form>

            {/* Switch login/signup */}
            <div className="mt-7 text-center">
              <p className="text-[15px] text-slate-500">
                {isLogin
                  ? "Don't have an account?"
                  : "Already have an account?"}{" "}
                <button
                  type="button"
                  onClick={switchMode}
                  disabled={submitting}
                  className="font-bold text-blue-600 transition hover:text-blue-700"
                >
                  {isLogin ? "Sign up" : "Log in"}
                </button>
              </p>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} Prepzo. All rights reserved.
          </p>
        </motion.section>
      </main>
    </div>
  );
}
