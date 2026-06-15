"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Brain, Cpu, MessageSquare, Terminal, Search } from "lucide-react";

const STEPS = [
  { text: "Analyzing Code Structure...", icon: Terminal, color: "text-blue-400" },
  { text: "Detecting Pattern...", icon: Search, color: "text-violet-400" },
  { text: "Building Dry Run...", icon: Cpu, color: "text-emerald-400" },
  { text: "Generating Interview Explanation...", icon: MessageSquare, color: "text-amber-400" },
  { text: "Polishing follow-up questions...", icon: Brain, color: "text-pink-400" },
];

export default function SkeletonLoader() {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const IconComp = STEPS[currentStep].icon;
  const progress = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col gap-6 w-full"
    >
      <div className="p-6 rounded-xl bg-slate-900/40 border border-indigo-500/10 flex flex-col gap-4 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-blue-500 via-indigo-500 to-pink-500 shimmer-bg" />

        <div className="flex items-center gap-4">
          <motion.div
            key={currentStep}
            initial={{ scale: 0.8, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20"
          >
            <IconComp className={`h-6 w-6 ${STEPS[currentStep].color}`} />
          </motion.div>

          <div className="flex-1">
            <h4 className="text-sm font-semibold text-slate-200">AI Coach Thinking</h4>
            <AnimatePresence mode="wait">
              <motion.p
                key={currentStep}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="text-xs text-slate-400 mt-0.5"
              >
                {STEPS[currentStep].text}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1 rounded-full border border-slate-800 text-[10px] font-bold tracking-wider text-slate-400">
            <motion.span
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="h-1.5 w-1.5 bg-indigo-400 rounded-full"
            />
            <span>STAGE {currentStep + 1}/{STEPS.length}</span>
          </div>
        </div>

        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.15 }}
            className={`p-6 rounded-xl bg-slate-900/20 border border-slate-900/60 flex flex-col gap-3 ${
              i === 2 ? "md:col-span-2" : ""
            }`}
          >
            <div className="h-4 w-1/4 rounded shimmer-bg" />
            <div className="h-3 w-5/6 rounded shimmer-bg" />
            <div className="h-3 w-4/5 rounded shimmer-bg" />
            {i === 2 && (
              <div className="flex gap-4 mt-2">
                <div className="h-8 w-1/3 rounded shimmer-bg" />
                <div className="h-8 w-1/3 rounded shimmer-bg" />
                <div className="h-8 w-1/3 rounded shimmer-bg" />
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <div className="flex justify-center">
        <Sparkles className="h-5 w-5 text-indigo-400 animate-pulse" />
      </div>
    </motion.div>
  );
}
