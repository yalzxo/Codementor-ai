"use client";

import { motion } from "framer-motion";
import { ParsedDataStructure } from "@/lib/parseDataStructures";

interface DataStructureRendererProps {
  structures: ParsedDataStructure[];
}

function ArrayView({ values, activeIndex }: { values: string[]; activeIndex?: number }) {
  return (
    <div className="flex flex-wrap gap-1.5 items-center">
      {values.map((val, idx) => (
        <motion.div
          key={`${val}-${idx}`}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: idx * 0.05 }}
          className={`px-3 py-2 rounded-lg font-mono text-sm border transition-all ${
            idx === activeIndex
              ? "bg-indigo-500/30 border-indigo-400 text-indigo-200 shadow-lg shadow-indigo-500/20 scale-105"
              : "bg-slate-800/80 border-slate-700 text-slate-300"
          }`}
        >
          [{val}]
        </motion.div>
      ))}
    </div>
  );
}

function MapView({ entries }: { entries: { key: string; value: string }[] }) {
  if (entries.length === 0) return null;
  return (
    <div className="inline-block rounded-lg border border-emerald-500/30 overflow-hidden">
      <table className="text-xs font-mono">
        <thead>
          <tr className="bg-emerald-500/10">
            <th className="px-4 py-2 border-r border-emerald-500/20 text-emerald-400">Key</th>
            <th className="px-4 py-2 text-emerald-400">Value</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, idx) => (
            <motion.tr
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="border-t border-emerald-500/20"
            >
              <td className="px-4 py-2 border-r border-emerald-500/20 text-slate-200">{entry.key}</td>
              <td className="px-4 py-2 text-emerald-300">{entry.value}</td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StackView({ values }: { values: string[] }) {
  const reversed = [...values].reverse();
  return (
    <div className="flex flex-col items-center gap-0">
      <span className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Top</span>
      {reversed.map((val, idx) => (
        <motion.div
          key={`${val}-${idx}`}
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: idx * 0.05 }}
          className={`w-16 text-center py-2 font-mono text-sm border-x border-slate-600 bg-slate-800/80 text-slate-200 ${
            idx === 0 ? "rounded-t-lg border-t" : ""
          } ${idx === reversed.length - 1 ? "rounded-b-lg border-b" : "border-b border-slate-700"}`}
        >
          {val}
        </motion.div>
      ))}
      {values.length === 0 && (
        <div className="w-16 py-3 text-center text-xs text-slate-500 border border-dashed border-slate-700 rounded-lg">
          empty
        </div>
      )}
    </div>
  );
}

function QueueView({ values }: { values: string[] }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] text-slate-500 font-semibold">Front →</span>
      <div className="flex gap-1">
        {values.map((val, idx) => (
          <motion.div
            key={`${val}-${idx}`}
            initial={{ x: -10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: idx * 0.05 }}
            className="px-3 py-2 rounded-lg font-mono text-sm bg-amber-500/10 border border-amber-500/30 text-amber-200"
          >
            [{val}]
          </motion.div>
        ))}
      </div>
      <span className="text-[10px] text-slate-500 font-semibold">← Rear</span>
    </div>
  );
}

function TreeView({ nodes }: { nodes: { id: string; label: string; parent?: string }[] }) {
  const root = nodes.find((n) => !n.parent) ?? nodes[0];
  const children = nodes.filter((n) => n.parent);

  return (
    <div className="flex flex-col items-center gap-4 py-2">
      {root && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-10 h-10 rounded-full bg-indigo-500/20 border-2 border-indigo-400 flex items-center justify-center font-mono text-sm text-indigo-200"
        >
          {root.label}
        </motion.div>
      )}
      {children.length > 0 && (
        <div className="flex gap-6">
          {children.map((child, idx) => (
            <motion.div
              key={child.id}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="flex flex-col items-center gap-1"
            >
              <div className="w-px h-4 bg-slate-600" />
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center font-mono text-xs text-slate-300">
                {child.label}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function GraphView({ nodes, edges }: { nodes: string[]; edges: [string, string][] }) {
  const radius = 60;
  const centerX = 80;
  const centerY = 80;

  const positions = nodes.map((node, idx) => {
    const angle = (2 * Math.PI * idx) / nodes.length - Math.PI / 2;
    return {
      node,
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
    };
  });

  return (
    <svg width="160" height="160" className="mx-auto">
      {edges.map(([from, to], idx) => {
        const fromPos = positions.find((p) => p.node === from);
        const toPos = positions.find((p) => p.node === to);
        if (!fromPos || !toPos) return null;
        return (
          <line
            key={idx}
            x1={fromPos.x}
            y1={fromPos.y}
            x2={toPos.x}
            y2={toPos.y}
            stroke="rgba(99,102,241,0.4)"
            strokeWidth="2"
          />
        );
      })}
      {positions.map(({ node, x, y }, idx) => (
        <g key={node}>
          <motion.circle
            cx={x}
            cy={y}
            r="16"
            fill="rgba(15,23,42,0.9)"
            stroke="rgba(99,102,241,0.6)"
            strokeWidth="2"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: idx * 0.1 }}
          />
          <text x={x} y={y + 4} textAnchor="middle" fill="#c7d2fe" fontSize="10" fontFamily="monospace">
            {node}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function DataStructureRenderer({ structures }: DataStructureRendererProps) {
  return (
    <div className="flex flex-col gap-4">
      {structures.map((ds, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.08 }}
        >
          {ds.type === "array" && <ArrayView values={ds.values} activeIndex={ds.activeIndex} />}
          {ds.type === "map" && <MapView entries={ds.entries} />}
          {ds.type === "stack" && <StackView values={ds.values} />}
          {ds.type === "queue" && <QueueView values={ds.values} />}
          {ds.type === "tree" && <TreeView nodes={ds.nodes} />}
          {ds.type === "graph" && <GraphView nodes={ds.nodes} edges={ds.edges} />}
          {ds.type === "text" && (
            <p className="text-xs font-mono text-slate-400 whitespace-pre-wrap">{ds.content}</p>
          )}
        </motion.div>
      ))}
    </div>
  );
}
