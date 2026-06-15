"use client";

import { motion } from "framer-motion";
import { PatternDetection as PatternDetectionType } from "@/lib/api";
import { Sparkles, TrendingUp } from "lucide-react";

const PATTERN_COLORS: Record<string, string> = {
  "Sliding Window": "from-violet-500/20 to-purple-500/20 border-violet-500/30 text-violet-300",
  "Two Pointers": "from-blue-500/20 to-cyan-500/20 border-blue-500/30 text-blue-300",
  "Hash Map": "from-emerald-500/20 to-teal-500/20 border-emerald-500/30 text-emerald-300",
  Stack: "from-orange-500/20 to-amber-500/20 border-orange-500/30 text-orange-300",
  Queue: "from-yellow-500/20 to-lime-500/20 border-yellow-500/30 text-yellow-300",
  DFS: "from-red-500/20 to-rose-500/20 border-red-500/30 text-red-300",
  BFS: "from-pink-500/20 to-fuchsia-500/20 border-pink-500/30 text-pink-300",
  "Dynamic Programming": "from-indigo-500/20 to-blue-500/20 border-indigo-500/30 text-indigo-300",
  Greedy: "from-green-500/20 to-emerald-500/20 border-green-500/30 text-green-300",
  "Binary Search": "from-sky-500/20 to-blue-500/20 border-sky-500/30 text-sky-300",
  Backtracking: "from-purple-500/20 to-violet-500/20 border-purple-500/30 text-purple-300",
};

interface PatternDetectionProps {
  pattern: PatternDetectionType;
}

export default function PatternDetection({ pattern }: PatternDetectionProps) {
  const colorClass =
    PATTERN_COLORS[pattern.name] ??
    "from-indigo-500/20 to-purple-500/20 border-indigo-500/30 text-indigo-300";

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`p-5 rounded-xl bg-gradient-to-r ${colorClass} border flex flex-col sm:flex-row sm:items-center gap-4`}
    >
      <div className="flex items-center gap-3 flex-1">
        <div className="p-2.5 rounded-xl bg-slate-950/40 border border-white/10">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">
            Detected Pattern
          </span>
          <h3 className="text-lg font-extrabold text-slate-100 mt-0.5">{pattern.name}</h3>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex flex-col items-center px-4 py-2 rounded-lg bg-slate-950/40 border border-white/10">
          <span className="text-[10px] font-semibold uppercase tracking-wider opacity-70">
            Confidence
          </span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <TrendingUp className="h-4 w-4" />
            <span className="text-xl font-black">{pattern.confidence}%</span>
          </div>
        </div>
      </div>

      <div className="sm:flex-1 sm:max-w-md">
        <span className="text-[10px] font-semibold uppercase tracking-wider opacity-70">Why</span>
        <p className="text-sm text-slate-200 mt-1 leading-relaxed">{pattern.explanation}</p>
      </div>
    </motion.div>
  );
}
