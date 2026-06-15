"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AnalysisResponse } from "@/lib/api";
import PatternDetection from "@/components/PatternDetection";
import DryRunSimulator from "@/components/DryRunSimulator";
import {
  BookOpen,
  Brain,
  Activity,
  Clock,
  MessageSquare,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Cpu,
} from "lucide-react";

interface AnalysisResultsProps {
  data: AnalysisResponse;
  code?: string;
  language?: string;
}

export default function AnalysisResults({ data, code = "", language = "python" }: AnalysisResultsProps) {
  const [activeTab, setActiveTab] = useState<
    "intuition" | "linebyline" | "dryrun" | "complexity" | "followups"
  >("intuition");
  const [openQuestionIndex, setOpenQuestionIndex] = useState<number | null>(null);

  const toggleQuestion = (index: number) => {
    setOpenQuestionIndex(openQuestionIndex === index ? null : index);
  };

  const defaultPattern = {
    name: "General Algorithm",
    confidence: 50,
    explanation: "Pattern analysis not available for this result.",
  };

  const renderIntuition = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col gap-6"
    >
      {data.algorithm_pattern && (
        <PatternDetection pattern={data.algorithm_pattern} />
      )}

      {!data.algorithm_pattern && (
        <PatternDetection pattern={defaultPattern} />
      )}

      <div className="p-6 rounded-xl bg-slate-900/40 border border-slate-800 flex flex-col gap-4">
        <div className="flex items-center gap-2.5 text-indigo-400 font-bold">
          <BookOpen className="h-5 w-5" />
          <h3 className="text-base text-slate-100">High-Level Intuition</h3>
        </div>
        <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
          {data.intuition}
        </p>
      </div>

      <div className="p-6 rounded-xl bg-slate-900/40 border border-slate-800 flex flex-col gap-6">
        <div className="flex items-center gap-2.5 text-indigo-400 font-bold">
          <Brain className="h-5 w-5" />
          <h3 className="text-base text-slate-100">Algorithmic Thought Process</h3>
        </div>
        <div className="relative border-l border-slate-800 pl-6 ml-3 flex flex-col gap-8 py-2">
          <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
            {data.thought_process}
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderLineByLine = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-4">
      <h3 className="text-lg font-bold text-slate-200 mb-2">Logical Breakdown</h3>
      {data.line_by_line.map((item, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.05 }}
          className="rounded-xl border border-slate-800 bg-slate-900/30 overflow-hidden flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-800"
        >
          <div className="p-4 bg-slate-950/80 md:w-5/12 font-mono text-xs text-slate-300 overflow-x-auto select-all whitespace-pre">
            {item.code}
          </div>
          <div className="p-5 md:w-7/12 flex flex-col gap-3 text-sm">
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                Purpose
              </span>
              <p className="text-slate-200 mt-0.5">{item.purpose}</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-indigo-500/80 uppercase tracking-wider block">
                Why it Exists
              </span>
              <p className="text-slate-300 mt-0.5">{item.why_exists}</p>
            </div>
            <div className="pt-2 border-t border-slate-900">
              <span className="text-xs font-semibold text-red-400/80 uppercase tracking-wider block">
                If Removed
              </span>
              <p className="text-slate-400 mt-0.5 italic">{item.if_removed}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );

  const renderDryRun = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Cpu className="h-5 w-5 text-indigo-400" />
          <h3 className="text-lg font-bold text-slate-200">Algorithm Execution Simulator</h3>
        </div>
        <p className="text-xs text-slate-400">
          Step through the algorithm interactively. Code highlights sync with each execution step.
        </p>
      </div>
      <DryRunSimulator steps={data.dry_run} code={code} language={language} />
    </motion.div>
  );

  const renderComplexity = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
              Time Complexity
            </span>
            <p className="text-slate-300 text-xs mt-1">Speed scaling behavior</p>
          </div>
          <div className="text-2xl font-black text-indigo-400 font-mono tracking-tight glow-text bg-indigo-500/10 px-4 py-2 rounded-lg border border-indigo-500/20">
            {data.complexity.time}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
              Space Complexity
            </span>
            <p className="text-slate-300 text-xs mt-1">Extra memory consumed</p>
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono tracking-tight glow-text bg-emerald-500/10 px-4 py-2 rounded-lg border border-emerald-500/20">
            {data.complexity.space}
          </div>
        </div>
      </div>

      <div className="p-6 rounded-xl bg-slate-900/40 border border-slate-800 flex flex-col gap-4">
        <div className="flex items-center gap-2.5 text-indigo-400 font-bold">
          <Clock className="h-5 w-5" />
          <h3 className="text-base text-slate-100 font-bold">Mathematical Derivation</h3>
        </div>
        <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
          {data.complexity.explanation}
        </p>
      </div>

      <div className="p-6 rounded-xl bg-gradient-to-r from-indigo-900/10 to-blue-900/10 border border-indigo-500/20 flex flex-col gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5">
          <MessageSquare className="h-24 w-24 text-indigo-400" />
        </div>
        <div className="flex items-center gap-2.5 text-indigo-300 font-extrabold">
          <MessageSquare className="h-5 w-5" />
          <h3 className="text-base text-slate-100 font-bold">
            Your Interview Pitch (1-2 Min Verbal Explanation)
          </h3>
        </div>
        <div className="p-4 bg-slate-950/80 rounded-lg border border-slate-850 text-slate-300 text-sm leading-relaxed whitespace-pre-wrap italic">
          &ldquo;{data.interview_explanation}&rdquo;
        </div>
      </div>
    </motion.div>
  );

  const renderFollowUps = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5 mb-2">
        <h3 className="text-lg font-bold text-slate-200">Interviewer Q&A prep</h3>
        <p className="text-xs text-slate-400">
          Likely follow-up questions from the interviewer and optimal answers.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        {data.follow_up_questions.map((item, idx) => {
          const isOpen = openQuestionIndex === idx;
          return (
            <div
              key={idx}
              className="rounded-xl border border-slate-800 bg-slate-900/20 overflow-hidden transition-all duration-200"
            >
              <button
                id={`btn-faq-${idx}`}
                onClick={() => toggleQuestion(idx)}
                className="w-full px-5 py-4 flex items-center justify-between text-left font-medium text-slate-200 hover:bg-slate-900/40 transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <span className="text-xs font-extrabold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded mt-0.5">
                    Q{idx + 1}
                  </span>
                  <span className="text-sm font-semibold">{item.question}</span>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 text-slate-400 flex-shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400 flex-shrink-0" />
                )}
              </button>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  className="px-5 pb-5 pt-1 text-sm text-slate-300 border-t border-slate-900 bg-slate-950/30 whitespace-pre-wrap leading-relaxed"
                >
                  <p className="text-slate-400 font-semibold mb-1">Recommended Response:</p>
                  {item.answer}
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );

  const tabs = [
    { id: "intuition" as const, label: "Intuition & Thoughts", icon: BookOpen },
    { id: "linebyline" as const, label: "Line-by-Line", icon: Activity },
    { id: "dryrun" as const, label: "Dry Run Simulator", icon: Cpu },
    { id: "complexity" as const, label: "Complexity & Pitch", icon: Clock },
    { id: "followups" as const, label: "Interviewer Q&A", icon: HelpCircle },
  ];

  return (
    <div className="flex flex-col gap-6 h-full">
      <div className="flex border-b border-slate-900 overflow-x-auto no-scrollbar">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            id={`tab-${id}`}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 sm:px-5 py-3.5 border-b-2 font-medium text-sm whitespace-nowrap transition-all cursor-pointer ${
              activeTab === id
                ? "border-indigo-500 text-indigo-400 bg-indigo-500/5 font-bold"
                : "border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-800"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden">{label.split(" ")[0]}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-1 py-2 pr-2">
        {activeTab === "intuition" && renderIntuition()}
        {activeTab === "linebyline" && renderLineByLine()}
        {activeTab === "dryrun" && renderDryRun()}
        {activeTab === "complexity" && renderComplexity()}
        {activeTab === "followups" && renderFollowUps()}
      </div>
    </div>
  );
}
