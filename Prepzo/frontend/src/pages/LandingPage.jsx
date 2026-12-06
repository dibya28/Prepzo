import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  FileSearch,
  Mic,
  BrainCircuit,
  ChartNoAxesCombined,
  CheckCircle2,
  Upload,
  Target,
  ShieldCheck,
  Zap,
  ChevronRight,
  GraduationCap,
  Menu,
  X,
  MessageSquareText,
  TrendingUp,
} from "lucide-react";

import prepzoHero from "../assets/prepzo-hero.png";

// --------------------------------------------------
// ANIMATION SETTINGS
// --------------------------------------------------

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
};

// --------------------------------------------------
// DATA
// --------------------------------------------------

const features = [
  {
    icon: FileSearch,
    number: "01",
    title: "AI Resume Analysis",
    description:
      "Analyze your resume with ATS scoring, keyword matching, and intelligent suggestions to make your profile stronger.",
  },
  {
    icon: Mic,
    number: "02",
    title: "AI Mock Interviews",
    description:
      "Practice realistic technical and HR interviews with AI-generated questions and personalized follow-ups.",
  },
  {
    icon: BrainCircuit,
    number: "03",
    title: "Smart Skill Assessment",
    description:
      "Discover your strengths, identify skill gaps, and understand what you need to improve for your target role.",
  },
  {
    icon: ChartNoAxesCombined,
    number: "04",
    title: "Performance Insights",
    description:
      "Receive detailed feedback, evaluate your answers, and track your progress with every practice session.",
  },
];

const steps = [
  {
    number: "01",
    icon: Upload,
    title: "Upload your resume",
    description:
      "Start by sharing your resume and the job role you want to prepare for.",
  },
  {
    number: "02",
    icon: BrainCircuit,
    title: "Get AI prepared",
    description:
      "Prepzo analyzes your profile and creates a personalized preparation experience.",
  },
  {
    number: "03",
    icon: Mic,
    title: "Practice interviews",
    description:
      "Experience realistic mock interviews and answer questions with confidence.",
  },
  {
    number: "04",
    icon: Target,
    title: "Improve and grow",
    description:
      "Understand your performance, work on weaknesses, and improve continuously.",
  },
];

// --------------------------------------------------
// REUSABLE SECTION HEADING
// --------------------------------------------------

function SectionHeading({ eyebrow, title, description }) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7 }}
      className="mx-auto max-w-3xl text-center"
    >
      <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-100 bg-white px-5 py-2.5 shadow-sm">
        <Sparkles size={16} className="text-cyan-600" />

        <span className="text-xs font-bold uppercase tracking-[0.17em] text-cyan-700">
          {eyebrow}
        </span>
      </div>

      <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-[#142746] sm:text-5xl lg:text-[54px]">
        {title}
      </h2>

      <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-500 sm:text-lg">
        {description}
      </p>
    </motion.div>
  );
}

// --------------------------------------------------
// NAVBAR
// --------------------------------------------------

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    ["Platform", "#platform"],
    ["Features", "#features"],
    ["How It Works", "#how-it-works"],
    ["About", "#about"],
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100/80 bg-white/90 backdrop-blur-2xl">
      <nav className="mx-auto flex h-[88px] max-w-[1440px] items-center justify-between px-6 lg:px-12 xl:px-16">
        {/* Prepzo Brand Logo */}
        <a href="#home" className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-[15px] bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-400 text-white shadow-lg shadow-blue-200/70 transition-transform duration-300 hover:scale-105">
            <BrainCircuit size={26} strokeWidth={2.2} />
          </div>

          <span className="brand-name text-[32px] text-[#142746]">
            Prepzo<span className="text-blue-600">.</span>
          </span>
        </a>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-9 lg:flex">
          {links.map(([label, href]) => (
            <a
              key={label}
              href={href}
              className="text-[15px] font-semibold text-slate-600 transition-colors duration-200 hover:text-cyan-600"
            >
              {label}
            </a>
          ))}
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center gap-5 sm:flex">
          <Link
            to="/login"
            className="px-3 py-3 text-[15px] font-semibold text-slate-700 transition hover:text-cyan-600"
          >
            Log in
          </Link>

          <Link
            to="/signup"
            className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 px-7 py-4 text-[15px] font-bold text-white shadow-lg shadow-cyan-200/60 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            Get Started
            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-xl border border-slate-200 bg-white p-3 text-slate-700 sm:hidden"
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </nav>

      {/* Mobile navigation */}
      {menuOpen && (
        <div className="absolute left-0 right-0 top-full border-t border-slate-100 bg-white p-6 shadow-xl sm:hidden">
          <div className="flex flex-col gap-5">
            {links.map(([label, href]) => (
              <a
                key={label}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="text-base font-semibold text-slate-600 hover:text-cyan-600"
              >
                {label}
              </a>
            ))}

            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="text-base font-semibold text-slate-600"
            >
              Log in
            </Link>

            <Link
              to="/signup"
              onClick={() => setMenuOpen(false)}
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-4 text-center text-base font-bold text-white"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

// --------------------------------------------------
// HERO IMAGE VISUAL
// --------------------------------------------------

function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[790px] py-10 sm:py-14">
      {/* Ambient lighting */}
      <div className="pointer-events-none absolute inset-[12%] rounded-full bg-cyan-300/35 blur-[110px]" />

      <div className="pointer-events-none absolute right-[5%] top-[10%] h-72 w-72 rounded-full bg-blue-300/30 blur-[100px]" />

      <div className="pointer-events-none absolute bottom-[5%] left-[10%] h-64 w-64 rounded-full bg-indigo-200/30 blur-[100px]" />

      {/* Subtle decorative rings */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-200/40" />

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-100/50" />

      {/* Main illustration */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 25 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1.1, ease: "easeOut" }}
        className="relative z-10"
      >
        <motion.img
          src={prepzoHero}
          alt="Prepzo AI-powered interview preparation platform"
          animate={{ y: [0, -9, 0] }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative z-10 block h-auto w-full object-contain"
          style={{
            mixBlendMode: "multiply",
            WebkitMaskImage:
              "radial-gradient(ellipse 78% 78% at 50% 48%, black 56%, rgba(0,0,0,0.9) 72%, transparent 100%)",
            maskImage:
              "radial-gradient(ellipse 78% 78% at 50% 48%, black 56%, rgba(0,0,0,0.9) 72%, transparent 100%)",
            filter: "drop-shadow(0 30px 45px rgba(45,100,160,0.18))",
          }}
        />
      </motion.div>

      {/* Floating AI insight card */}
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -left-1 top-[15%] z-20 rounded-2xl border border-white/90 bg-white/90 px-4 py-3.5 shadow-[0_18px_45px_rgba(35,91,150,0.16)] backdrop-blur-xl sm:-left-5 sm:px-5"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
            <Sparkles size={19} />
          </div>

          <div>
            <p className="text-sm font-bold text-slate-700">Prepzo AI</p>

            <p className="mt-1 text-[11px] font-medium text-slate-400">
              Intelligent feedback
            </p>
          </div>
        </div>
      </motion.div>

      {/* Floating readiness card */}
      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{
          duration: 5.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute bottom-[14%] right-0 z-20 rounded-2xl border border-white/90 bg-white/95 p-4 shadow-[0_18px_45px_rgba(35,91,150,0.17)] backdrop-blur-xl sm:right-[-10px] sm:p-5"
      >
        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
          Interview readiness
        </p>

        <div className="mt-2 flex items-center gap-3">
          <span className="text-3xl font-extrabold tracking-tight text-[#142746]">
            92%
          </span>

          <span className="flex items-center gap-1 text-xs font-bold text-emerald-500">
            <TrendingUp size={14} />
            Ready
          </span>
        </div>

        <div className="mt-3 h-1.5 w-36 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400" />
        </div>
      </motion.div>

      {/* Floating decorative sparkle */}
      <motion.div
        animate={{
          rotate: [0, 20, 0],
          opacity: [0.5, 1, 0.5],
        }}
        transition={{ duration: 4, repeat: Infinity }}
        className="absolute right-[13%] top-[3%] z-20"
      >
        <Sparkles size={26} className="text-cyan-500" />
      </motion.div>
    </div>
  );
}

// --------------------------------------------------
// HERO SECTION
// --------------------------------------------------

function Hero() {
  return (
    <section
      id="home"
      className="relative isolate overflow-hidden bg-[#F3F9FF]"
    >
      {/* Background atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 top-10 h-[500px] w-[500px] rounded-full bg-cyan-200/35 blur-[130px]" />

        <div className="absolute right-0 top-0 h-[600px] w-[600px] rounded-full bg-blue-200/35 blur-[140px]" />

        <div className="absolute bottom-0 left-1/3 h-72 w-96 rounded-full bg-violet-100/30 blur-[120px]" />

        <div className="absolute inset-0 bg-[radial-gradient(#9FC9E5_0.65px,transparent_0.65px)] [background-size:30px_30px] opacity-25" />
      </div>

      <div className="mx-auto grid max-w-[1440px] items-center gap-5 px-6 py-14 lg:min-h-[760px] lg:grid-cols-[0.95fr_1.05fr] lg:px-12 lg:py-16 xl:px-16">
        {/* Left hero content */}
        <motion.div
          initial={{ opacity: 0, x: -35 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10"
        >
          <div className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-cyan-100 bg-white/85 px-5 py-3 shadow-sm backdrop-blur">
            <Sparkles size={17} className="text-cyan-600" />

            <span className="text-xs font-bold uppercase tracking-[0.16em] text-slate-600">
              AI-powered career preparation
            </span>
          </div>

          <h1 className="max-w-[700px] text-[52px] font-extrabold leading-[1.04] tracking-[-0.055em] text-[#142746] sm:text-[68px] xl:text-[82px]">
            Prepare smarter.
            <br />

            <span className="bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Interview better.
            </span>

            <br />
            Get hired.
          </h1>

          <p className="mt-8 max-w-[550px] text-[17px] leading-[1.9] text-slate-500 sm:text-[19px]">
            Your next opportunity deserves better preparation. Analyze your
            resume, practice realistic AI interviews, and turn every attempt
            into an opportunity to improve.
          </p>

          {/* CTA buttons */}
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              to="/signup"
              className="group inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-8 py-5 text-[15px] font-bold text-white shadow-[0_15px_35px_-12px_rgba(8,145,178,0.6)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              Get Started Free

              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <a
              href="#features"
              className="group inline-flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white/90 px-7 py-5 text-[15px] font-semibold text-slate-700 shadow-sm transition-all hover:-translate-y-1 hover:border-cyan-300 hover:shadow-lg"
            >
              Explore Prepzo

              <ArrowUpRight size={18} className="text-cyan-600" />
            </a>
          </div>

          {/* Trust points */}
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4 text-[13px] font-medium text-slate-500 sm:text-sm">
            <span className="flex items-center gap-2.5">
              <CheckCircle2 size={17} className="text-emerald-500" />
              Personalized preparation
            </span>

            <span className="flex items-center gap-2.5">
              <CheckCircle2 size={17} className="text-emerald-500" />
              Actionable AI feedback
            </span>
          </div>
        </motion.div>

        {/* Right hero illustration */}
        <div className="relative z-10 lg:-mr-10">
          <HeroVisual />
        </div>
      </div>

      {/* Brand strip */}
      <div className="relative mx-auto max-w-7xl px-6 pb-10 lg:px-12">
        <div className="h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 pt-8 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400 sm:text-xs">
          <span>Prepare with purpose</span>
          <span className="h-1 w-1 rounded-full bg-cyan-400" />
          <span>Practice with confidence</span>
          <span className="h-1 w-1 rounded-full bg-cyan-400" />
          <span>Progress with Prepzo</span>
        </div>
      </div>
    </section>
  );
}

// --------------------------------------------------
// FEATURES SECTION
// --------------------------------------------------

function Features() {
  return (
    <section
      id="features"
      className="bg-white px-6 py-28 lg:px-12 lg:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="The Prepzo advantage"
          title="Everything you need to feel interview-ready."
          description="A connected preparation experience that helps you understand your strengths, work on your gaps, and approach opportunities with confidence."
        />

        <div className="mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.number}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-[#FBFDFF] p-8 transition-all duration-300 hover:-translate-y-2 hover:border-cyan-100 hover:bg-white hover:shadow-[0_22px_55px_-25px_rgba(45,105,160,0.22)]"
              >
                <div className="absolute right-6 top-5 text-4xl font-light text-slate-100 transition-colors group-hover:text-cyan-100">
                  {feature.number}
                </div>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-50 to-blue-100 text-cyan-700 transition-all group-hover:scale-110">
                  <Icon size={25} />
                </div>

                <h3 className="mt-8 text-xl font-bold text-[#172B4D]">
                  {feature.title}
                </h3>

                <p className="mt-4 text-[15px] leading-7 text-slate-500">
                  {feature.description}
                </p>

                <div className="mt-8 flex items-center gap-2 text-sm font-bold text-cyan-700">
                  Discover more

                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// --------------------------------------------------
// PLATFORM SHOWCASE
// --------------------------------------------------

function Platform() {
  const platformItems = [
    {
      icon: FileSearch,
      title: "Resume analysis",
      sub: "Understand your starting point",
      color: "bg-cyan-50 text-cyan-600",
    },
    {
      icon: Target,
      title: "Skill assessment",
      sub: "Discover what to improve",
      color: "bg-violet-50 text-violet-600",
    },
    {
      icon: Mic,
      title: "Mock interview",
      sub: "Practice real interview scenarios",
      color: "bg-blue-50 text-blue-600",
    },
    {
      icon: ChartNoAxesCombined,
      title: "Performance report",
      sub: "Learn from every attempt",
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <section
      id="platform"
      className="relative overflow-hidden bg-[#F3F8FE] px-6 py-28 lg:px-12 lg:py-32"
    >
      <div className="pointer-events-none absolute -right-40 top-0 h-[500px] w-[500px] rounded-full bg-blue-200/30 blur-[120px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -25 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="mb-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-cyan-700">
            <Sparkles size={17} />
            More than interview practice
          </div>

          <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-[#142746] sm:text-5xl lg:text-[54px]">
            One platform.
            <br />
            A smarter way to
            <span className="text-cyan-600"> prepare.</span>
          </h2>

          <p className="mt-7 max-w-lg text-base leading-8 text-slate-500 sm:text-lg">
            Prepzo brings your resume, interview practice, skill development,
            and performance insights together in one intelligent preparation
            experience.
          </p>

          <div className="mt-10 space-y-6">
            {[
              "Preparation tailored to your target role",
              "Technical and HR interview practice",
              "Feedback that helps you understand what to improve",
              "A clearer picture of your interview readiness",
            ].map((item) => (
              <div key={item} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50">
                  <CheckCircle2 size={17} className="text-emerald-600" />
                </div>

                <p className="text-[15px] leading-7 text-slate-600 sm:text-base">
                  {item}
                </p>
              </div>
            ))}
          </div>

          <a
            href="#how-it-works"
            className="mt-10 inline-flex items-center gap-2 text-base font-bold text-cyan-700 transition hover:gap-3"
          >
            See how it works
            <ArrowRight size={18} />
          </a>
        </motion.div>

        {/* Platform panel */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative"
        >
          <div className="absolute inset-10 rounded-full bg-cyan-200/50 blur-[80px]" />

          <div className="relative overflow-hidden rounded-[30px] border border-white bg-white p-7 shadow-[0_30px_80px_-35px_rgba(43,93,153,0.3)] sm:p-10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Your preparation journey
                </p>

                <h3 className="mt-3 text-2xl font-bold text-[#172B4D]">
                  Built around you.
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-50">
                <BrainCircuit className="text-cyan-600" size={24} />
              </div>
            </div>

            <div className="mt-10 space-y-4">
              {platformItems.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="flex items-center gap-4 rounded-xl border border-slate-100 bg-[#FCFDFF] p-5 transition-colors hover:border-cyan-100"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                    >
                      <Icon size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-base font-bold text-slate-700">
                        {item.title}
                      </p>

                      <p className="mt-1 text-sm text-slate-400">
                        {item.sub}
                      </p>
                    </div>

                    <CheckCircle2 size={19} className="text-emerald-500" />
                  </div>
                );
              })}
            </div>

            <div className="mt-7 rounded-xl bg-gradient-to-r from-[#EAFBFC] to-[#EFF4FF] p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-cyan-800">
                <Sparkles size={17} />
                One step closer to your next opportunity
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// --------------------------------------------------
// HOW IT WORKS
// --------------------------------------------------

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="bg-white px-6 py-28 lg:px-12 lg:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Simple by design"
          title="Your journey to better interviews."
          description="A guided preparation journey that turns your career goals into a clear, practical plan."
        />

        <div className="relative mt-20 grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="absolute left-[12%] right-[12%] top-8 hidden border-t border-dashed border-cyan-200 lg:block" />

          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.number}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.12 }}
                className="relative text-center"
              >
                <div className="relative z-10 mx-auto flex h-[68px] w-[68px] items-center justify-center rounded-2xl border border-cyan-100 bg-white text-cyan-600 shadow-[0_8px_30px_-10px_rgba(8,145,178,0.3)]">
                  <Icon size={27} />
                </div>

                <p className="mt-7 text-xs font-bold tracking-[0.18em] text-cyan-600">
                  STEP {step.number}
                </p>

                <h3 className="mt-3 text-xl font-bold text-[#172B4D]">
                  {step.title}
                </h3>

                <p className="mx-auto mt-4 max-w-[260px] text-[15px] leading-7 text-slate-500">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// --------------------------------------------------
// WHY PREPZO
// --------------------------------------------------

function WhyPrepzo() {
  const reasons = [
    {
      icon: ShieldCheck,
      title: "Structured preparation",
      description:
        "Bring your preparation activities into one organized place.",
    },
    {
      icon: Zap,
      title: "Intelligent assistance",
      description:
        "Use AI insights to make your practice more purposeful.",
    },
    {
      icon: MessageSquareText,
      title: "Meaningful feedback",
      description:
        "Understand your answers and identify opportunities to improve.",
    },
    {
      icon: ChartNoAxesCombined,
      title: "Visible progress",
      description:
        "Reflect on your preparation and see where you can grow.",
    },
  ];

  return (
    <section
      id="about"
      className="bg-[#F5F9FF] px-6 py-28 lg:px-12 lg:py-32"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-cyan-700">
            <GraduationCap size={19} />
            Your growth matters
          </div>

          <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-[#142746] sm:text-5xl lg:text-[54px]">
            Confidence isn't
            <br />
            a coincidence.
            <br />
            <span className="text-cyan-600">It's preparation.</span>
          </h2>

          <p className="mt-7 max-w-lg text-base leading-8 text-slate-500 sm:text-lg">
            Every interview is an opportunity to learn. Prepzo helps you
            understand where you stand, practice with purpose, and make
            meaningful progress toward your career goals.
          </p>

          <Link
            to="/signup"
            className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#172B4D] px-7 py-5 text-[15px] font-semibold text-white shadow-lg transition hover:-translate-y-1 hover:bg-cyan-700"
          >
            Start preparing
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {reasons.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="rounded-2xl border border-white bg-white p-7 shadow-[0_12px_35px_-25px_rgba(42,91,145,0.25)] transition-all hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                  <Icon size={23} />
                </div>

                <h3 className="mt-6 text-lg font-bold text-[#172B4D]">
                  {item.title}
                </h3>

                <p className="mt-3 text-[15px] leading-7 text-slate-500">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// --------------------------------------------------
// FINAL CTA
// --------------------------------------------------

function FinalCTA() {
  return (
    <section className="bg-white px-6 py-24 lg:px-12">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-gradient-to-br from-[#123A65] via-[#145B89] to-[#087F9C] px-7 py-20 text-center shadow-[0_25px_70px_-25px_rgba(12,95,139,0.5)] sm:px-14">
        <div className="pointer-events-none absolute -left-20 -top-28 h-80 w-80 rounded-full bg-cyan-300/20 blur-[80px]" />

        <div className="pointer-events-none absolute -bottom-40 -right-10 h-96 w-96 rounded-full bg-blue-300/20 blur-[90px]" />

        <div className="relative">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
            <Sparkles className="text-cyan-200" size={26} />
          </div>

          <h2 className="mx-auto mt-8 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Your next opportunity starts with you.
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-blue-100 sm:text-lg">
            Prepare with intention, practice with confidence, and take the
            next step in your career with Prepzo.
          </p>

          <Link
            to="/signup"
            className="group mt-10 inline-flex items-center gap-3 rounded-xl bg-white px-8 py-5 text-[15px] font-bold text-[#126187] shadow-xl transition hover:-translate-y-1 hover:shadow-2xl"
          >
            Get Started Free

            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

// --------------------------------------------------
// FOOTER
// --------------------------------------------------

function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-[#F8FBFF] px-6 pb-9 pt-16 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          {/* Brand */}
          <div>
            <a href="#home" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-400 text-white shadow-lg shadow-blue-200/60">
                <BrainCircuit size={25} strokeWidth={2.2} />
              </div>

              <span className="brand-name text-[29px] text-[#142746]">
                Prepzo<span className="text-blue-600">.</span>
              </span>
            </a>

            <p className="mt-6 max-w-xs text-[15px] leading-8 text-slate-500">
              Prepare smarter. Interview better. Take your next career step
              with confidence.
            </p>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-base font-bold text-[#172B4D]">Platform</h4>

            <div className="mt-6 space-y-4 text-[15px] text-slate-500">
              <a
                className="block transition hover:text-cyan-600"
                href="#features"
              >
                Features
              </a>

              <a
                className="block transition hover:text-cyan-600"
                href="#platform"
              >
                Platform
              </a>

              <a
                className="block transition hover:text-cyan-600"
                href="#how-it-works"
              >
                How it works
              </a>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h4 className="text-base font-bold text-[#172B4D]">Explore</h4>

            <div className="mt-6 space-y-4 text-[15px] text-slate-500">
              <a
                className="block transition hover:text-cyan-600"
                href="#about"
              >
                About Prepzo
              </a>

              <Link
                className="block transition hover:text-cyan-600"
                to="/login"
              >
                Log in
              </Link>

              <Link
                className="block transition hover:text-cyan-600"
                to="/signup"
              >
                Get started
              </Link>
            </div>
          </div>

          {/* Journey */}
          <div>
            <h4 className="text-base font-bold text-[#172B4D]">Your journey</h4>

            <p className="mt-6 text-[15px] leading-8 text-slate-500">
              Every great opportunity begins with preparation.
            </p>

            <Link
              to="/signup"
              className="mt-4 inline-flex items-center gap-2 text-[15px] font-bold text-cyan-700 transition hover:text-blue-700"
            >
              Start with Prepzo
              <ChevronRight size={17} />
            </Link>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-16 flex flex-col gap-4 border-t border-slate-200 pt-8 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Prepzo. All rights reserved.</p>

          <p>Built to help you prepare for what comes next.</p>
        </div>
      </div>
    </footer>
  );
}

// --------------------------------------------------
// COMPLETE LANDING PAGE
// --------------------------------------------------

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-white font-sans text-slate-800">
      <Navbar />
      <Hero />
      <Features />
      <Platform />
      <HowItWorks />
      <WhyPrepzo />
      <FinalCTA />
      <Footer />
    </main>
  );
}
