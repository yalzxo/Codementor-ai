"use client";

import { useState, useEffect } from "react";
import Editor from "@monaco-editor/react";
import { Play, RotateCcw, AlertCircle } from "lucide-react";

const CODE_PRESETS: Record<string, string> = {
  cpp: `#include <vector>
#include <unordered_map>

class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        std::unordered_map<int, int> numMap;
        for (int i = 0; i < nums.size(); ++i) {
            int complement = target - nums[i];
            if (numMap.count(complement)) {
                return {numMap[complement], i};
            }
            numMap[nums[i]] = i;
        }
        return {};
    }
};`,
  java: `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> numMap = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (numMap.containsKey(complement)) {
                return new int[] { numMap.get(complement), i };
            }
            numMap.put(nums[i], i);
        }
        return new int[] {};
    }
}`,
  python: `class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        num_map = {}
        for i, num in enumerate(nums):
            complement = target - num
            if complement in num_map:
                return [num_map[complement], i]
            num_map[num] = i
        return []`
};

interface CodeEditorProps {
  onAnalyze: (code: string, language: string) => void;
  isLoading: boolean;
}

export default function CodeEditor({ onAnalyze, isLoading }: CodeEditorProps) {
  const [language, setLanguage] = useState<string>("python");
  const [code, setCode] = useState<string>("");

  useEffect(() => {
    setCode(CODE_PRESETS[language]);
  }, [language]);

  const handleReset = () => {
    setCode(CODE_PRESETS[language]);
  };

  const handleSubmit = () => {
    if (!code.trim()) return;
    onAnalyze(code, language);
  };

  const getMonacoLanguage = (lang: string) => {
    if (lang === "cpp") return "cpp";
    return lang;
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/60 rounded-xl border border-slate-800 overflow-hidden shadow-xl">
      {/* Editor Header Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
        <div className="flex items-center gap-4">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Editor Settings</span>
          <div className="flex bg-slate-900 rounded-lg p-0.5 border border-slate-800">
            <button
              id="btn-lang-python"
              onClick={() => setLanguage("python")}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer transition-all ${
                language === "python"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Python
            </button>
            <button
              id="btn-lang-cpp"
              onClick={() => setLanguage("cpp")}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer transition-all ${
                language === "cpp"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              C++
            </button>
            <button
              id="btn-lang-java"
              onClick={() => setLanguage("java")}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer transition-all ${
                language === "java"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Java
            </button>
          </div>
        </div>

        <button
          id="btn-reset-code"
          onClick={handleReset}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-all cursor-pointer"
          title="Reset code template"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {/* Editor Body */}
      <div className="flex-1 min-h-[350px] relative">
        <Editor
          height="100%"
          language={getMonacoLanguage(language)}
          theme="vs-dark"
          value={code}
          onChange={(val) => setCode(val || "")}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: "var(--font-mono)",
            automaticLayout: true,
            scrollBeyondLastLine: false,
            padding: { top: 12, bottom: 12 },
            renderLineHighlight: "all",
            lineNumbersMinChars: 3,
            cursorBlinking: "smooth",
            cursorSmoothCaretAnimation: "on",
            roundedSelection: true,
          }}
          loading={
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/50">
              <span className="text-sm text-slate-400">Loading code editor...</span>
            </div>
          }
        />
      </div>

      {/* Editor Footer Action */}
      <div className="px-4 py-3 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <AlertCircle className="h-3.5 w-3.5 text-indigo-500/80" />
          <span>Paste your DSA solution above to analyze.</span>
        </div>

        <button
          id="btn-analyze-code"
          onClick={handleSubmit}
          disabled={isLoading || !code.trim()}
          className="flex items-center gap-2 px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-sm font-semibold text-white disabled:text-slate-500 border border-indigo-500/30 disabled:border-transparent shadow-lg shadow-indigo-500/10 disabled:shadow-none hover:scale-[1.02] active:scale-[0.98] disabled:scale-100 transition-all cursor-pointer"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-200 border-t-transparent" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" />
              <span>Analyze Code</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
