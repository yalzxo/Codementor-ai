"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DryRunStep } from "@/lib/api";
import { parseAllFromStep } from "@/lib/parseDataStructures";
import DataStructureRenderer from "@/components/DataStructureRenderer";
import CodeViewer from "@/components/CodeViewer";
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  ArrowDown,
} from "lucide-react";

interface DryRunSimulatorProps {
  steps: DryRunStep[];
  code: string;
  language: string;
}

const SPEEDS = [
  { label: "1x", ms: 2000 },
  { label: "2x", ms: 1000 },
  { label: "4x", ms: 500 },
];

export default function DryRunSimulator({ steps, code, language }: DryRunSimulatorProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [openExplanation, setOpenExplanation] = useState(false);

  const totalSteps = steps.length;
  const currentStep = steps[currentStepIndex];
  const progress = totalSteps > 0 ? ((currentStepIndex + 1) / totalSteps) * 100 : 0;

  const goNext = useCallback(() => {
    setCurrentStepIndex((prev) => Math.min(prev + 1, totalSteps - 1));
  }, [totalSteps]);

  const goPrev = useCallback(() => {
    setCurrentStepIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, SPEEDS[speedIndex].ms);
    return () => clearInterval(interval);
  }, [isPlaying, speedIndex, totalSteps]);

  useEffect(() => {
    setOpenExplanation(false);
  }, [currentStepIndex]);

  if (!currentStep) {
    return (
      <div className="p-8 text-center text-slate-400 text-sm">
        No dry run steps available for this analysis.
      </div>
    );
  }

  const structures = parseAllFromStep(
    currentStep.input,
    currentStep.state_changes,
    currentStep.intermediate_values
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Split screen: Code + Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-[320px]">
        <CodeViewer
          code={code}
          language={language}
          highlightLine={currentStep.executing_line}
        />

        <div className="flex flex-col gap-3">
          {/* Progress bar */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300">
                Step {currentStepIndex + 1} / {totalSteps}
              </span>
              <span className="text-slate-500">{Math.round(progress)}% complete</span>
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              />
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={goPrev}
              disabled={currentStepIndex === 0}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-slate-200 border border-slate-700 transition-all cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white border border-indigo-500/30 transition-all cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  Play
                </>
              )}
            </button>

            <button
              onClick={goNext}
              disabled={currentStepIndex >= totalSteps - 1}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-slate-200 border border-slate-700 transition-all cursor-pointer"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1 ml-auto">
              {SPEEDS.map((speed, idx) => (
                <button
                  key={speed.label}
                  onClick={() => setSpeedIndex(idx)}
                  className={`px-2 py-1 rounded text-[10px] font-bold transition-all cursor-pointer ${
                    speedIndex === idx
                      ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {speed.label}
                </button>
              ))}
            </div>
          </div>

          {/* Timeline card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStepIndex}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.25 }}
              className="flex-1 p-4 rounded-xl bg-slate-900/50 border border-slate-800 flex flex-col gap-4 overflow-y-auto max-h-[400px]"
            >
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-extrabold">
                  Step {currentStep.step}
                </span>
                {currentStep.executing_line && (
                  <span className="text-[10px] text-slate-500 font-mono">
                    Line {currentStep.executing_line}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-3">
                <Section title="Current Input" content={currentStep.input} />
                <Section title="Variables" content={currentStep.intermediate_values} mono />
                <div>
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                    Data Structures
                  </span>
                  <div className="mt-2">
                    <DataStructureRenderer structures={structures} />
                  </div>
                </div>
                <Section title="Output" content={currentStep.output} highlight />
              </div>

              {/* Explain This Step */}
              {currentStep.step_explanation && (
                <div className="border-t border-slate-800 pt-3">
                  <button
                    onClick={() => setOpenExplanation(!openExplanation)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/20 text-amber-300 text-xs font-semibold transition-all cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Lightbulb className="h-4 w-4" />
                      Explain This Step
                    </span>
                    {openExplanation ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>

                  <AnimatePresence>
                    {openExplanation && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-3 flex flex-col gap-3 p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                          <ExplainItem
                            label="Why did this happen?"
                            text={currentStep.step_explanation.why}
                          />
                          <ExplainItem
                            label="What changed?"
                            text={currentStep.step_explanation.what_changed}
                          />
                          <ExplainItem
                            label="What to notice"
                            text={currentStep.step_explanation.observation}
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Mini timeline dots (mobile-friendly) */}
      <div className="flex items-center justify-center gap-1 flex-wrap px-2">
        {steps.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentStepIndex(idx)}
            className={`w-2 h-2 rounded-full transition-all cursor-pointer ${
              idx === currentStepIndex
                ? "bg-indigo-400 scale-125"
                : idx < currentStepIndex
                  ? "bg-indigo-500/40"
                  : "bg-slate-700"
            }`}
            aria-label={`Go to step ${idx + 1}`}
          />
        ))}
      </div>

      {currentStepIndex < totalSteps - 1 && (
        <motion.div
          animate={{ y: [0, 4, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="flex justify-center text-slate-600"
        >
          <ArrowDown className="h-4 w-4" />
        </motion.div>
      )}
    </div>
  );
}

function Section({
  title,
  content,
  mono,
  highlight,
}: {
  title: string;
  content: string;
  mono?: boolean;
  highlight?: boolean;
}) {
  if (!content?.trim()) return null;
  return (
    <div>
      <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
        {title}
      </span>
      <p
        className={`mt-1 text-xs leading-relaxed whitespace-pre-wrap ${
          mono ? "font-mono text-slate-300" : "text-slate-300"
        } ${highlight ? "text-emerald-300 font-mono" : ""}`}
      >
        {content}
      </p>
    </div>
  );
}

function ExplainItem({ label, text }: { label: string; text: string }) {
  return (
    <div>
      <span className="text-[10px] font-bold text-amber-400/80 uppercase tracking-wider">
        {label}
      </span>
      <p className="text-xs text-slate-300 mt-1 leading-relaxed">{text}</p>
    </div>
  );
}
