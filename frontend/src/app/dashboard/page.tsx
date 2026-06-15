"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Navbar from "@/components/Navbar";
import CodeEditor from "@/components/CodeEditor";
import AnalysisResults from "@/components/AnalysisResults";
import SkeletonLoader from "@/components/SkeletonLoader";
import { api, AnalysisResponse, AnalysisHistoryItem } from "@/lib/api";
import { History, Sparkles, BookOpen, AlertCircle, Trash2, KeyRound } from "lucide-react";
import Link from "next/link";
import confetti from "canvas-confetti";

export default function DashboardPage() {
  const [user, setUser] = useState<{ id: number; email: string } | null>(null);
  const [history, setHistory] = useState<AnalysisHistoryItem[]>([]);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);
  const [analyzedCode, setAnalyzedCode] = useState<string>("");
  const [analyzedLanguage, setAnalyzedLanguage] = useState<string>("python");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeHistoryId, setActiveHistoryId] = useState<number | null>(null);
  const confettiFired = useRef(false);

  const loadHistory = useCallback(async () => {
    try {
      const data = await api.getHistory();
      setHistory(data);
    } catch {
      // User may not be logged in or token expired
    }
  }, []);

  useEffect(() => {
    api.getMe().then((currUser) => {
      if (currUser) {
        setUser(currUser);
        loadHistory();
      }
    });
  }, [loadHistory]);

  const fireConfetti = () => {
    if (confettiFired.current) return;
    confettiFired.current = true;
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#6366f1", "#818cf8", "#a5b4fc", "#10b981", "#f59e0b"],
    });
    setTimeout(() => {
      confettiFired.current = false;
    }, 3000);
  };

  const handleAnalyze = async (code: string, language: string) => {
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    setActiveHistoryId(null);
    setAnalyzedCode(code);
    setAnalyzedLanguage(language);

    try {
      const result = await api.analyzeCode(code, language);
      setAnalysisResult(result);
      fireConfetti();

      const token =
        typeof window !== "undefined" ? localStorage.getItem("codementor_token") : null;
      if (token) {
        await loadHistory();
        const me = await api.getMe();
        if (me) setUser(me);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An error occurred during analysis.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectHistoryItem = (item: AnalysisHistoryItem) => {
    setAnalysisResult(item.result);
    setAnalyzedCode(item.code);
    setAnalyzedLanguage(item.language);
    setActiveHistoryId(item.id);
    setError(null);
  };

  const handleDeleteHistoryItem = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    try {
      await api.deleteHistory(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
      if (activeHistoryId === id) {
        setAnalysisResult(null);
        setActiveHistoryId(null);
      }
    } catch {
      setError("Failed to delete history item.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-50">
      <Navbar />

      <div className="flex-1 flex flex-col lg:flex-row max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 gap-8">
        <div className="w-full lg:w-4/12 flex flex-col gap-6">
          <div className="p-5 rounded-xl bg-slate-900/40 border border-slate-800 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-200">
                <History className="h-4 w-4 text-indigo-400" />
                <h3 className="text-sm">Analysis History</h3>
              </div>
              <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-bold">
                {history.length} Saved
              </span>
            </div>

            {!user ? (
              <div className="p-4 rounded-lg bg-indigo-950/20 border border-indigo-900/30 text-center flex flex-col items-center gap-2.5">
                <KeyRound className="h-5 w-5 text-indigo-400" />
                <p className="text-xs text-slate-400 leading-relaxed">
                  Sign in to save and sync your analyzed DSA solutions.
                </p>
                <Link
                  id="btn-history-signin"
                  href="/login"
                  className="px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-[10px] font-bold text-white transition-colors cursor-pointer"
                >
                  Sign In Now
                </Link>
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-500">
                No past solutions analyzed yet.
              </div>
            ) : (
              <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleSelectHistoryItem(item)}
                    className={`group flex items-center justify-between p-2.5 rounded-lg border transition-all cursor-pointer ${
                      activeHistoryId === item.id
                        ? "border-indigo-500/40 bg-indigo-500/10"
                        : "border-slate-900 hover:border-slate-800 bg-slate-950/40 hover:bg-slate-900/30"
                    }`}
                  >
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] uppercase font-bold text-indigo-400">
                          {item.language}
                        </span>
                        <span className="text-[9px] text-slate-500">
                          {new Date(item.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 truncate font-mono max-w-[150px]">
                        {item.code.substring(0, 30)}...
                      </p>
                    </div>
                    <button
                      id={`btn-delete-history-${item.id}`}
                      onClick={(e) => handleDeleteHistoryItem(e, item.id)}
                      className="p-1 rounded text-slate-600 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                      title="Delete entry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex-1 min-h-[450px]">
            <CodeEditor onAnalyze={handleAnalyze} isLoading={isLoading} />
          </div>
        </div>

        <div className="w-full lg:w-8/12 flex flex-col min-h-[500px]">
          {isLoading && (
            <div className="flex-1 flex flex-col justify-center">
              <SkeletonLoader />
            </div>
          )}

          {error && (
            <div className="flex-1 flex flex-col justify-center items-center">
              <div className="max-w-md p-6 rounded-xl bg-red-500/10 border border-red-500/25 flex flex-col items-center text-center gap-3">
                <AlertCircle className="h-8 w-8 text-red-400" />
                <h4 className="font-bold text-slate-200 text-sm">Analysis Process Failed</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{error}</p>
                <div className="text-[10px] text-slate-500 bg-slate-950 p-2.5 rounded border border-slate-900 font-mono">
                  Make sure your backend .env file has valid OPENAI_API_KEY configured.
                </div>
              </div>
            </div>
          )}

          {!isLoading && !error && !analysisResult && (
            <div className="flex-1 flex flex-col justify-center items-center border border-dashed border-slate-800 rounded-xl bg-slate-900/10 p-8 text-center gap-4">
              <div className="p-4 bg-indigo-500/5 rounded-2xl border border-indigo-500/10">
                <Sparkles className="h-8 w-8 text-indigo-400 animate-pulse" />
              </div>
              <h3 className="font-bold text-slate-200 text-base">Ready for Coaching</h3>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                Paste your solution in the code editor, select the programming language, and tap
                Analyze to begin the coaching session.
              </p>
              <div className="flex flex-col gap-2 items-start mt-2 border border-slate-900 bg-slate-950/60 p-4 rounded-lg text-left text-xs max-w-sm">
                <p className="font-semibold text-indigo-300">Our Coach covers:</p>
                <ul className="list-disc pl-4 text-slate-400 space-y-1">
                  <li>Algorithm pattern detection</li>
                  <li>Interactive dry run simulator</li>
                  <li>Line-by-line purpose and impact</li>
                  <li>Visual data structure rendering</li>
                  <li>1-2 minute speakable verbal presentation</li>
                </ul>
              </div>
            </div>
          )}

          {!isLoading && !error && analysisResult && (
            <div className="flex-1 flex flex-col">
              <AnalysisResults
                data={analysisResult}
                code={analyzedCode}
                language={analyzedLanguage}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
