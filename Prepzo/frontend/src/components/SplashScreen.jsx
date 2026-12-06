
import { motion } from "framer-motion";
import { BrainCircuit } from "lucide-react";

export default function SplashScreen() {
  return (
    <motion.main
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse at 50% 45%, #FFFFFF 0%, #F1F7FF 48%, #E6F0FC 100%)",
      }}
      exit={{ opacity: 0, scale: 1.025, filter: "blur(8px)" }}
      transition={{ duration: 0.9, ease: "easeInOut" }}
    >
      {/* Ambient lighting */}
      <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-300/20 blur-[120px]" />

      <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-sky-200/30 blur-[130px]" />

      <div className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-indigo-200/25 blur-[130px]" />

      {/* Fine background grid */}
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(87,147,220,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(87,147,220,0.12) 1px, transparent 1px)",
          backgroundSize: "65px 65px",
          maskImage:
            "radial-gradient(ellipse at center, black 0%, transparent 75%)",
        }}
      />

      {/* Floating particles */}
      {[
        ["18%", "25%", 3],
        ["78%", "30%", 4],
        ["25%", "75%", 3],
        ["82%", "72%", 3],
        ["68%", "18%", 2],
        ["34%", "19%", 2],
      ].map(([left, top, size], i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-blue-400/60"
          style={{
            left,
            top,
            width: size,
            height: size,
          }}
          animate={{
            y: [0, -15, 0],
            opacity: [0.3, 0.9, 0.3],
          }}
          transition={{
            duration: 3 + i * 0.4,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.3,
          }}
        />
      ))}

      {/* Center branding */}
      <div className="relative z-10 flex flex-col items-center">

        {/* Logo composition */}
        <motion.div
          initial={{ opacity: 0, scale: 0.65, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            duration: 1,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative mb-7 flex h-32 w-32 items-center justify-center"
        >
          {/* Outer orbital ring */}
          <motion.div
            className="absolute inset-0 rounded-[38px] border border-blue-300/40"
            animate={{ rotate: 360 }}
            transition={{
              duration: 18,
              repeat: Infinity,
              ease: "linear",
            }}
          />

          {/* Gradient logo tile */}
          <div className="absolute inset-[9px] flex items-center justify-center rounded-[32px] border border-white/70 bg-gradient-to-br from-[#5793DC] via-[#3978C8] to-[#254E91] shadow-[0_15px_55px_rgba(64,117,190,0.28)]">
            <BrainCircuit
              className="h-[65px] w-[65px] text-white"
              strokeWidth={1.8}
            />
          </div>

          {/* Subtle glow */}
          <div className="absolute -inset-5 -z-10 rounded-full bg-blue-400/15 blur-2xl" />
        </motion.div>

        {/* Brand name */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.8 }}
          className="brand-name text-[64px] font-extrabold tracking-[-3.5px] text-[#23436C] sm:text-[76px]"
        >
          Prepzo<span className="text-[#5793DC]">.</span>
        </motion.h1>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.8 }}
          className="mt-1 text-[11px] font-medium tracking-[4px] text-[#829AB7] sm:text-xs"
        >
          PREPARE. PRACTICE. PROGRESS.
        </motion.p>

        {/* Loading indicator */}
        <motion.div
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: 1, width: 115 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="mt-12 h-[3px] overflow-hidden rounded-full bg-blue-100"
        >
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#A5CCF5] via-[#5793DC] to-[#315FAD]"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{
              duration: 1.8,
              delay: 0.9,
              ease: "easeInOut",
            }}
          />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-4 text-[11px] font-medium tracking-[1px] text-[#9AAEC5]"
        >
          Crafting your experience
        </motion.p>
      </div>

      {/* Bottom subtle branding */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-8 text-[10px] tracking-[3px] text-[#A5B5C9]"
      >
        INTELLIGENCE MEETS OPPORTUNITY
      </motion.div>
    </motion.main>
  );
}
