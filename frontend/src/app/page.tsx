"use client";

import Link from "next/link";
import { Terminal, Brain, MessageSquare, Clock, Cpu, Play, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-50 relative overflow-hidden">
      {/* Background Decorative Grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />

      {/* Decorative Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />

      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10 flex flex-col items-center justify-center text-center">
        {/* Sparkle Tag */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-300 mb-6 animate-pulse">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Stop memorizing templates. Start explaining solutions.</span>
        </div>

        {/* Hero Headline */}
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl leading-tight">
          Your Personal AI <span className="text-gradient font-black">DSA Interview Coach</span>
        </h1>
        
        <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-2xl leading-relaxed">
          Paste your C++, Java, or Python solutions. Get structured breakdowns of intuition, step-by-step dry runs, complexity derivations, and spoken responses to ace technical rounds.
        </p>

        {/* Call to Actions */}
        <div className="mt-10 flex flex-col sm:flex-row gap-4 items-center justify-center">
          <Link
            id="btn-hero-dashboard"
            href="/dashboard"
            className="flex items-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-base font-bold text-white border border-indigo-500/30 shadow-lg shadow-indigo-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>Open Coach Workspace</span>
            <Play className="h-4 w-4 fill-current" />
          </Link>
          
          <Link
            id="btn-hero-login"
            href="/login"
            className="px-8 py-4 bg-slate-900/60 hover:bg-slate-900 rounded-xl text-base font-bold text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 transition-all cursor-pointer"
          >
            Sign In with History
          </Link>
        </div>

        {/* Feature Cards Grid */}
        <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-8 w-full text-left">
          {/* Card 1 */}
          <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 hover:border-indigo-500/20 transition-all duration-300 flex flex-col gap-4 group">
            <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 w-fit group-hover:scale-105 transition-transform">
              <Brain className="h-6 w-6 text-indigo-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">High-Level Intuition</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Understand why an algorithm works through core observations instead of memorizing line sequences.
              </p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 hover:border-indigo-500/20 transition-all duration-300 flex flex-col gap-4 group">
            <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 w-fit group-hover:scale-105 transition-transform">
              <Cpu className="h-6 w-6 text-indigo-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">Execution Dry Runs</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Watch stacks, queues, sliding windows, and pointers mutate step-by-step through execution trace tables.
              </p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 hover:border-indigo-500/20 transition-all duration-300 flex flex-col gap-4 group">
            <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 w-fit group-hover:scale-105 transition-transform">
              <MessageSquare className="h-6 w-6 text-indigo-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">Spoken Explanations</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Speak standard pitches formatted for engineers: approach, core data structure choices, and time/space derivations.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-slate-900 py-8 text-center text-xs text-slate-600">
        <p>&copy; {new Date().getFullYear()} CodeMentor AI. Built for technical placement preparation.</p>
      </footer>
    </div>
  );
}
