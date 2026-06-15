"use client";

import { useEffect, useRef } from "react";
import Editor, { Monaco } from "@monaco-editor/react";
import type { editor } from "monaco-editor";

interface CodeViewerProps {
  code: string;
  language: string;
  highlightLine?: number | null;
}

export default function CodeViewer({ code, language, highlightLine }: CodeViewerProps) {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const decorationRef = useRef<string[]>([]);

  const getMonacoLanguage = (lang: string) => (lang === "cpp" ? "cpp" : lang);

  useEffect(() => {
    const ed = editorRef.current;
    const monaco = monacoRef.current;
    if (!ed || !monaco) return;

    decorationRef.current = ed.deltaDecorations(decorationRef.current, []);

    if (highlightLine && highlightLine > 0) {
      decorationRef.current = ed.deltaDecorations(decorationRef.current, [
        {
          range: new monaco.Range(highlightLine, 1, highlightLine, 1),
          options: {
            isWholeLine: true,
            className: "executing-line-highlight",
            glyphMarginClassName: "executing-line-glyph",
          },
        },
      ]);
      ed.revealLineInCenter(highlightLine);
    }
  }, [highlightLine, code]);

  return (
    <div className="h-full min-h-[300px] rounded-xl border border-slate-800 overflow-hidden bg-slate-950">
      <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider">
        Code Viewer
      </div>
      <Editor
        height="100%"
        language={getMonacoLanguage(language)}
        theme="vs-dark"
        value={code}
        onMount={(ed, monaco) => {
          editorRef.current = ed;
          monacoRef.current = monaco;
          ed.updateOptions({ readOnly: true });
        }}
        options={{
          minimap: { enabled: false },
          fontSize: 13,
          fontFamily: "var(--font-mono)",
          automaticLayout: true,
          scrollBeyondLastLine: false,
          padding: { top: 8, bottom: 8 },
          lineNumbers: "on",
          readOnly: true,
          renderLineHighlight: "none",
          glyphMargin: true,
          lineDecorationsWidth: 8,
        }}
      />
    </div>
  );
}
