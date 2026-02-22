"use client";

import { useState, useMemo } from "react";

const PRESETS = [
  { name: "Email", pattern: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}", flags: "g" },
  { name: "URL", pattern: "https?://[\\w\\-._~:/?#\\[\\]@!$&'()*+,;=%]+", flags: "g" },
  { name: "Phone", pattern: "\\+?[\\d\\s\\-()]{7,15}", flags: "g" },
  { name: "IP Address", pattern: "\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b", flags: "g" },
  { name: "Date (YYYY-MM-DD)", pattern: "\\d{4}-\\d{2}-\\d{2}", flags: "g" },
  { name: "Hex Color", pattern: "#[0-9a-fA-F]{3,8}\\b", flags: "gi" },
];

export default function Home() {
  const [pattern, setPattern] = useState("[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}");
  const [flags, setFlags] = useState("g");
  const [testString, setTestString] = useState("Contact us at hello@example.com or support@shinobiapp.com for help.\nInvalid: not-an-email, @missing.com");
  const [replace, setReplace] = useState("");

  const result = useMemo(() => {
    try {
      const regex = new RegExp(pattern, flags);
      const matches = [...testString.matchAll(new RegExp(pattern, flags.includes("g") ? flags : flags + "g"))];

      // Highlighted text
      let highlighted = testString;
      const parts: { text: string; match: boolean }[] = [];
      let lastIndex = 0;
      for (const match of matches) {
        if (match.index !== undefined && match.index >= lastIndex) {
          if (match.index > lastIndex) parts.push({ text: testString.slice(lastIndex, match.index), match: false });
          parts.push({ text: match[0], match: true });
          lastIndex = match.index + match[0].length;
        }
      }
      if (lastIndex < testString.length) parts.push({ text: testString.slice(lastIndex), match: false });

      const replaced = replace ? testString.replace(regex, replace) : null;

      return { valid: true, matches, parts, replaced, error: null };
    } catch (err: any) {
      return { valid: false, matches: [], parts: [{ text: testString, match: false }], replaced: null, error: err.message };
    }
  }, [pattern, flags, testString, replace]);

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">Regex Tester</h1>

        {/* Pattern */}
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800 space-y-3">
          <div className="flex gap-2">
            <span className="text-gray-400 font-mono py-2">/</span>
            <input type="text" value={pattern} onChange={(e) => setPattern(e.target.value)}
              className="flex-1 font-mono bg-transparent border-b-2 border-blue-500 px-2 py-2 focus:outline-none text-lg" />
            <span className="text-gray-400 font-mono py-2">/</span>
            <input type="text" value={flags} onChange={(e) => setFlags(e.target.value)}
              className="w-16 font-mono bg-transparent border-b-2 border-blue-500 px-2 py-2 focus:outline-none text-lg" />
          </div>
          {result.error && <p className="text-red-500 text-sm">❌ {result.error}</p>}

          {/* Presets */}
          <div className="flex gap-2 flex-wrap">
            {PRESETS.map((p) => (
              <button key={p.name} onClick={() => { setPattern(p.pattern); setFlags(p.flags); }}
                className="text-xs bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Test string */}
          <div>
            <h2 className="text-sm font-semibold mb-2">Test String</h2>
            <textarea value={testString} onChange={(e) => setTestString(e.target.value)} rows={8}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 font-mono text-sm" />
          </div>

          {/* Highlighted matches */}
          <div>
            <h2 className="text-sm font-semibold mb-2">
              Matches <span className="text-gray-400">({result.matches.length})</span>
            </h2>
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 font-mono text-sm whitespace-pre-wrap min-h-[200px]">
              {result.parts.map((part, i) => (
                <span key={i} className={part.match ? "bg-yellow-200 dark:bg-yellow-800/50 text-yellow-900 dark:text-yellow-200 rounded px-0.5" : ""}>
                  {part.text}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Match details */}
        {result.matches.length > 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <h2 className="text-sm font-semibold mb-2">Match Details</h2>
            <div className="grid grid-cols-3 gap-2">
              {result.matches.slice(0, 20).map((match, i) => (
                <div key={i} className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2 text-xs font-mono">
                  <span className="text-gray-400">#{i + 1}</span>{" "}
                  <span className="text-blue-500">&quot;{match[0]}&quot;</span>
                  <span className="text-gray-400 ml-2">@{match.index}</span>
                  {match.length > 1 && (
                    <div className="mt-1 text-gray-400">
                      Groups: {match.slice(1).map((g, j) => <span key={j} className="text-purple-400 mr-1">{g || "∅"}</span>)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Replace */}
        <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800 space-y-3">
          <h2 className="text-sm font-semibold">Replace</h2>
          <input type="text" value={replace} onChange={(e) => setReplace(e.target.value)}
            placeholder="Replacement string (supports $1, $2...)"
            className="w-full rounded border px-3 py-2 font-mono text-sm dark:bg-gray-800" />
          {result.replaced && (
            <pre className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 text-sm font-mono whitespace-pre-wrap">{result.replaced}</pre>
          )}
        </div>
      </div>
    </main>
  );
}
