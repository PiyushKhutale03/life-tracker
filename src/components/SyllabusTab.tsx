import React, { useState } from "react";
import { Calculator, RefreshCw, Search } from "lucide-react";
import type { Subject, SyllabusTopic, TopicStatus } from "../types";
import { computeSubjectStats } from "../utils/analytics";

interface SyllabusTabProps {
  syllabus: SyllabusTopic[];
  onUpdateTopic: (topic: SyllabusTopic) => Promise<void>;
}

interface DrillQuestion {
  prompt: string;
  answer: number;
}

function makeDrillQuestion(): DrillQuestion {
  if (Math.random() < 0.6) {
    const a = 12 + Math.floor(Math.random() * 20); // 12..31
    const b = 2 + Math.floor(Math.random() * 8); // 2..9
    return { prompt: `${a} × ${b} = ?`, answer: a * b };
  }
  const n = 11 + Math.floor(Math.random() * 21); // 11..31
  if (Math.random() < 0.5) {
    return { prompt: `${n}² = ?`, answer: n * n };
  }
  return { prompt: `√${n * n} = ?`, answer: n };
}

export const SyllabusTab: React.FC<SyllabusTabProps> = ({
  syllabus,
  onUpdateTopic,
}) => {
  const [filterSubject, setFilterSubject] = useState<"All" | Subject>("All");
  const [onlyWeak, setOnlyWeak] = useState(false);
  const [query, setQuery] = useState("");

  const [drill, setDrill] = useState<DrillQuestion>(makeDrillQuestion);
  const [drillInput, setDrillInput] = useState("");
  const [drillStats, setDrillStats] = useState({ right: 0, total: 0, feedback: "" });

  const subjectStats = computeSubjectStats(syllabus);

  const filtered = syllabus.filter((t) => {
    if (filterSubject !== "All" && t.subject !== filterSubject) return false;
    if (onlyWeak && !t.needsRevision && (t.accuracyPct === 0 || t.accuracyPct >= 70)) {
      return false;
    }
    if (query.trim() && !t.topic.toLowerCase().includes(query.trim().toLowerCase())) {
      return false;
    }
    return true;
  });

  const handleDrillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const guess = Number(drillInput.trim());
    if (!drillInput.trim() || Number.isNaN(guess)) return;
    const isRight = guess === drill.answer;
    setDrillStats((prev) => ({
      right: prev.right + (isRight ? 1 : 0),
      total: prev.total + 1,
      feedback: isRight ? "Correct!" : `Was ${drill.answer}`,
    }));
    setDrill(makeDrillQuestion());
    setDrillInput("");
  };

  return (
    <div className="space-y-6">
      {/* Quick Tables & Squares Speed Drill */}
      <section className="app-surface rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold flex items-center gap-2">
            <Calculator className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            Speed Maths Drill (Tables 12–31 &amp; Squares/Roots 11–31)
          </h2>
          <p className="text-xs text-muted-token mt-1">
            Score: <strong>{drillStats.right}/{drillStats.total}</strong>
            {drillStats.feedback ? ` · Last: ${drillStats.feedback}` : " · Random drills beat reciting in order"}
          </p>
        </div>

        <form onSubmit={handleDrillSubmit} className="flex items-center gap-2">
          <span className="text-lg font-bold px-3 py-1.5 rounded-xl app-muted min-w-28 text-center">
            {drill.prompt}
          </span>
          <input
            aria-label="Speed maths answer"
            type="number"
            value={drillInput}
            onChange={(e) => setDrillInput(e.target.value)}
            placeholder="Answer"
            className="w-24 app-muted border border-token rounded-xl px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium"
          >
            Check
          </button>
          <button
            type="button"
            aria-label="Next random question"
            onClick={() => {
              setDrill(makeDrillQuestion());
              setDrillInput("");
            }}
            className="p-2 rounded-xl app-muted hover:opacity-80"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </section>

      {/* Subject Completion Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {subjectStats.map((s) => (
          <div key={s.subject} className="app-surface rounded-2xl p-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold">{s.subject}</span>
              <span className="text-xs font-bold text-emerald-400">{s.completionPct}%</span>
            </div>
            <div className="h-2 w-full rounded-full app-muted mt-2 overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: `${s.completionPct}%` }} />
            </div>
            <p className="text-xs text-muted-token mt-2">
              {s.mastered} mastered · {s.practiced} practiced · {s.learning} learning
            </p>
          </div>
        ))}
      </div>

      {/* Filters & Syllabus Table */}
      <section className="app-surface rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(["All", "Quant", "Reasoning", "English", "GA & Banking"] as const).map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setFilterSubject(sub)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  filterSubject === sub
                    ? "bg-emerald-600 text-white"
                    : "app-muted hover:opacity-80"
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={onlyWeak}
                onChange={(e) => setOnlyWeak(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              Weak / Needs Revision Only
            </label>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-muted-token absolute left-3 top-2.5" aria-hidden="true" />
              <input
                aria-label="Search syllabus topic"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search topic..."
                className="app-muted border border-token rounded-xl pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <caption className="sr-only">IBPS and SBI Clerk and PO complete syllabus tracker</caption>
            <thead>
              <tr className="border-b border-token text-xs uppercase text-muted-token">
                <th scope="col" className="py-2 pr-3">Subject</th>
                <th scope="col" className="py-2 pr-3">Topic</th>
                <th scope="col" className="py-2 pr-3">Status</th>
                <th scope="col" className="py-2 pr-3">Accuracy %</th>
                <th scope="col" className="py-2 pr-3">Confidence</th>
                <th scope="col" className="py-2 pr-3">Revise?</th>
                <th scope="col" className="py-2">Notes</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-b border-token/60">
                  <td className="py-2.5 pr-3 whitespace-nowrap text-xs font-medium text-muted-token">
                    {item.subject}
                  </td>
                  <td className="py-2.5 pr-3 min-w-52">
                    <span className="font-medium">{item.topic}</span>
                    {item.priority === "High" && (
                      <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                        High ROI
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-3">
                    <select
                      aria-label={`Status for ${item.topic}`}
                      value={item.status}
                      onChange={(e) =>
                        onUpdateTopic({
                          ...item,
                          status: e.target.value as TopicStatus,
                          lastRevised: new Date().toISOString().slice(0, 10),
                        })
                      }
                      className="app-muted border border-token rounded-lg px-2 py-1 text-xs"
                    >
                      <option value="Not Started">Not Started</option>
                      <option value="Learning">Learning</option>
                      <option value="Practiced">Practiced</option>
                      <option value="Mastered">Mastered</option>
                    </select>
                  </td>
                  <td className="py-2.5 pr-3">
                    <input
                      aria-label={`Accuracy percentage for ${item.topic}`}
                      type="number"
                      min={0}
                      max={100}
                      value={item.accuracyPct}
                      onChange={(e) =>
                        onUpdateTopic({ ...item, accuracyPct: Number(e.target.value) })
                      }
                      className="w-16 app-muted border border-token rounded-lg px-2 py-1 text-xs"
                    />
                  </td>
                  <td className="py-2.5 pr-3">
                    <select
                      aria-label={`Confidence rating for ${item.topic}`}
                      value={item.confidence}
                      onChange={(e) =>
                        onUpdateTopic({
                          ...item,
                          confidence: Number(e.target.value) as 1 | 2 | 3 | 4 | 5,
                        })
                      }
                      className="app-muted border border-token rounded-lg px-2 py-1 text-xs"
                    >
                      <option value={1}>1 / 5</option>
                      <option value={2}>2 / 5</option>
                      <option value={3}>3 / 5</option>
                      <option value={4}>4 / 5</option>
                      <option value={5}>5 / 5</option>
                    </select>
                  </td>
                  <td className="py-2.5 pr-3 text-center">
                    <input
                      aria-label={`Flag ${item.topic} for revision`}
                      type="checkbox"
                      checked={item.needsRevision}
                      onChange={(e) =>
                        onUpdateTopic({ ...item, needsRevision: e.target.checked })
                      }
                      className="w-4 h-4 rounded"
                    />
                  </td>
                  <td className="py-2.5 min-w-44">
                    <input
                      aria-label={`Notes for ${item.topic}`}
                      type="text"
                      value={item.notes}
                      placeholder="Short note..."
                      onChange={(e) =>
                        onUpdateTopic({ ...item, notes: e.target.value })
                      }
                      className="w-full app-muted border border-token rounded-lg px-2 py-1 text-xs"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
