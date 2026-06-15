export type ParsedDataStructure =
  | { type: "array"; values: string[]; activeIndex?: number }
  | { type: "map"; entries: { key: string; value: string }[] }
  | { type: "stack"; values: string[] }
  | { type: "queue"; values: string[] }
  | { type: "tree"; nodes: { id: string; label: string; parent?: string }[] }
  | { type: "graph"; nodes: string[]; edges: [string, string][] }
  | { type: "text"; content: string };

function parseArrayValues(raw: string): string[] {
  return raw
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

function extractActiveIndex(text: string): number | undefined {
  const patterns = [
    /(?:active|highlight|index|i|j|ptr)\s*=\s*(\d+)/i,
    /\[(\d+)\]/,
    /at index (\d+)/i,
    /index (\d+)/i,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return parseInt(match[1], 10);
  }
  return undefined;
}

function parseMap(content: string): ParsedDataStructure {
  const entries: { key: string; value: string }[] = [];
  const pairs = content.match(/([^,{}:]+):([^,{}:]+)/g) ?? [];
  for (const pair of pairs) {
    const [key, value] = pair.split(":").map((s) => s.trim());
    if (key && value !== undefined) entries.push({ key, value });
  }
  return { type: "map", entries };
}

function parseTree(content: string): ParsedDataStructure {
  const nodes: { id: string; label: string; parent?: string }[] = [];
  const pairs = content.match(/(\w+):([^,{}]+)/g) ?? [];
  for (const pair of pairs) {
    const [key, value] = pair.split(":").map((s) => s.trim());
    if (key === "root") {
      nodes.push({ id: value, label: value });
    } else if (key.endsWith("left") || key.endsWith("right")) {
      const parentMatch = key.match(/^(\w+)(left|right)$/);
      if (parentMatch) {
        nodes.push({ id: value, label: value, parent: parentMatch[1] });
      }
    } else {
      nodes.push({ id: key, label: value, parent: key.includes("left") || key.includes("right") ? "root" : undefined });
    }
  }
  if (nodes.length === 0) return { type: "text", content: `Tree=${content}` };
  return { type: "tree", nodes };
}

function parseGraph(content: string): ParsedDataStructure {
  const nodesMatch = content.match(/nodes:\[([^\]]*)\]/);
  const edgesMatch = content.match(/edges:\[([^\]]*)\]/);
  const nodes = nodesMatch ? parseArrayValues(nodesMatch[1]) : [];
  const edges: [string, string][] = [];
  if (edgesMatch) {
    const edgeStrs = edgesMatch[1].split(",").map((e) => e.trim());
    for (const e of edgeStrs) {
      const parts = e.split("-").map((s) => s.trim());
      if (parts.length === 2) edges.push([parts[0], parts[1]]);
    }
  }
  return { type: "graph", nodes, edges };
}

export function parseDataStructureString(text: string, contextText = ""): ParsedDataStructure[] {
  const results: ParsedDataStructure[] = [];
  const activeIndex = extractActiveIndex(contextText + " " + text);

  const patterns: { regex: RegExp; parser: (m: RegExpMatchArray) => ParsedDataStructure | null }[] = [
    {
      regex: /(?:Map|HashMap|Dict|map|hashmap)\s*=\s*\{([^}]*)\}/gi,
      parser: (m) => parseMap(m[1]),
    },
    {
      regex: /(?:Stack|stack)\s*=\s*\[([^\]]*)\]/gi,
      parser: (m) => ({ type: "stack", values: parseArrayValues(m[1]) }),
    },
    {
      regex: /(?:Queue|queue|Deque|deque)\s*=\s*\[([^\]]*)\]/gi,
      parser: (m) => ({ type: "queue", values: parseArrayValues(m[1]) }),
    },
    {
      regex: /(?:Tree|tree|BST)\s*=\s*\{([^}]*)\}/gi,
      parser: (m) => parseTree(m[1]),
    },
    {
      regex: /(?:Graph|graph)\s*=\s*\{([^}]*)\}/gi,
      parser: (m) => parseGraph(m[1]),
    },
    {
      regex: /(?:nums|array|arr|input|values)\s*=\s*\[([^\]]*)\]/gi,
      parser: (m) => ({
        type: "array",
        values: parseArrayValues(m[1]),
        activeIndex,
      }),
    },
    {
      regex: /\[([^\]]+)\]/g,
      parser: (m) => {
        const values = parseArrayValues(m[1]);
        if (values.length > 0 && values.every((v) => v.length < 20)) {
          return { type: "array", values, activeIndex };
        }
        return null;
      },
    },
  ];

  let remaining = text;
  for (const { regex, parser } of patterns) {
    regex.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      const parsed = parser(match);
      if (parsed) results.push(parsed);
      remaining = remaining.replace(match[0], "");
    }
  }

  const trimmed = remaining.replace(/[,;|]/g, " ").trim();
  if (trimmed && results.length === 0) {
    results.push({ type: "text", content: text });
  }

  return results;
}

export function parseAllFromStep(input: string, stateChanges: string, intermediate: string): ParsedDataStructure[] {
  const combined = `${input} | ${stateChanges} | ${intermediate}`;
  const fromState = parseDataStructureString(stateChanges, combined);
  const fromInput = parseDataStructureString(input, combined);
  const fromIntermediate = parseDataStructureString(intermediate, combined);

  const seen = new Set<string>();
  const merged: ParsedDataStructure[] = [];

  for (const item of [...fromInput, ...fromState, ...fromIntermediate]) {
    const key = JSON.stringify(item);
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(item);
    }
  }

  return merged.length > 0 ? merged : [{ type: "text", content: stateChanges || input || intermediate }];
}
