import React from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Dumbbell,
  Flame,
  Scale,
  TrendingDown,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailyLog, SyllabusTopic, UserSettings } from "../types";
import {
  buildDietSeries,
  buildStudySeries,
  buildWeightSeries,
  computeDiagnostics,
  computeSubjectStats,
} from "../utils/analytics";

interface DashboardTabProps {
  logs: DailyLog[];
  syllabus: SyllabusTopic[];
  settings: UserSettings;
  onGoToTab: (tab: "dashboard" | "daily" | "workout" | "syllabus" | "physique" | "settings") => void;
  onLoadSampleData: () => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  logs,
  syllabus,
  settings,
  onGoToTab,
  onLoadSampleData,
}) => {
  const weightSeries = buildWeightSeries(logs, settings);
  const studySeries = buildStudySeries(logs);
  const dietSeries = buildDietSeries(logs, settings);
  const subjectStats = computeSubjectStats(syllabus);
  const diagnostics = computeDiagnostics(logs, syllabus, settings);

  const last7 = logs.slice(-7);
  const latestWeight =
    weightSeries.length > 0 ? weightSeries[weightSeries.length - 1] : null;
  const weekStudyHours = last7.reduce(
    (sum, l) => sum + l.quantH + l.reasoningH + l.englishH + l.gaH + l.mocksH,
    0
  );
  const plannedWorkouts = last7.filter((l) => l.dayType !== "Rest").length;
  const doneWorkouts = last7.filter((l) => l.dayType !== "Rest" && l.workoutDone).length;
  const dietDays = last7.filter((l) => l.calories > 0 || l.protein > 0);
  const avgProtein =
    dietDays.length > 0
      ? Math.round(dietDays.reduce((s, l) => s + l.protein, 0) / dietDays.length)
      : 0;
  const avgDailySpend =
    dietDays.length > 0
      ? Math.round(dietDays.reduce((s, l) => s + l.foodSpendInr, 0) / dietDays.length)
      : 0;
  const projectedMonthlyFood = settings.messMonthlyInr + avgDailySpend * 30;

  return (
    <div className="space-y-6">
      {logs.length === 0 && (
        <div className="app-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-emerald-500/40">
          <div>
            <h2 className="text-base font-semibold">Ready for Day 1!</h2>
            <p className="text-sm text-muted-token mt-1">
              Log your first day in <strong>Daily Log</strong>, or load a 14-day realistic preview to test all charts and weak-spot diagnostics.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={onLoadSampleData}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-emerald-600 hover:bg-emerald-500 text-white transition"
            >
              Load 14-Day Preview
            </button>
            <button
              type="button"
              onClick={() => onGoToTab("daily")}
              className="px-4 py-2 rounded-xl text-sm font-medium app-muted hover:opacity-90 transition"
            >
              Log Today
            </button>
          </div>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="app-surface rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted-token">
            <span>7-DAY AVG WEIGHT</span>
            <Scale className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          </div>
          <p className="fluid-metric font-bold mt-2">
            {latestWeight ? `${latestWeight.movingAvg} kg` : `${settings.startWeightKg} kg`}
          </p>
          <p className="text-xs text-muted-token mt-1">
            Goal: {settings.goalWeightKg} kg{" "}
            {latestWeight
              ? `(${(latestWeight.movingAvg - settings.goalWeightKg).toFixed(1)} kg left)`
              : "· Log morning weight"}
          </p>
        </div>

        <div className="app-surface rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted-token">
            <span>WEEKLY BANKING STUDY</span>
            <BookOpen className="w-4 h-4 text-sky-400" aria-hidden="true" />
          </div>
          <p className="fluid-metric font-bold mt-2">
            {weekStudyHours.toFixed(1)}h{" "}
            <span className="text-sm font-normal text-muted-token">
              / {settings.weeklyStudyTargetH}h
            </span>
          </p>
          <p className="text-xs text-muted-token mt-1">
            {last7.length} day{last7.length === 1 ? "" : "s"} logged in current window
          </p>
        </div>

        <div className="app-surface rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted-token">
            <span>WORKOUTS &amp; RUNS (7D)</span>
            <Dumbbell className="w-4 h-4 text-amber-400" aria-hidden="true" />
          </div>
          <p className="fluid-metric font-bold mt-2">
            {doneWorkouts}{" "}
            <span className="text-sm font-normal text-muted-token">
              / {plannedWorkouts || 5}
            </span>
          </p>
          <p className="text-xs text-muted-token mt-1">
            Target: 3 Gym (A/B/C) + 2 Easy Runs
          </p>
        </div>

        <div className="app-surface rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted-token">
            <span>AVG PROTEIN &amp; BUDGET</span>
            <Flame className="w-4 h-4 text-rose-400" aria-hidden="true" />
          </div>
          <p className="fluid-metric font-bold mt-2">
            {avgProtein}g{" "}
            <span className="text-sm font-normal text-muted-token">
              / {settings.proteinTargetG}g
            </span>
          </p>
          <p className="text-xs text-muted-token mt-1">
            Est. food + mess: ₹{projectedMonthlyFood.toLocaleString()}/mo
          </p>
        </div>
      </div>

      {/* Where I Am Lacking + Syllabus Mastery */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="app-surface rounded-2xl p-5" aria-labelledby="lack-heading">
          <div className="flex items-center justify-between mb-4">
            <h2 id="lack-heading" className="text-base font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" aria-hidden="true" />
              Where You Are Lacking (Auto-Diagnosis)
            </h2>
          </div>
          <ul className="space-y-3">
            {diagnostics.map((item) => {
              const badgeStyles =
                item.severity === "critical"
                  ? "border-rose-500/40 bg-rose-500/10"
                  : item.severity === "warn"
                  ? "border-amber-500/40 bg-amber-500/10"
                  : "border-emerald-500/40 bg-emerald-500/10";
              const tagColor =
                item.severity === "critical"
                  ? "text-rose-400"
                  : item.severity === "warn"
                  ? "text-amber-400"
                  : "text-emerald-400";
              return (
                <li
                  key={item.id}
                  className={`rounded-xl border p-3.5 ${badgeStyles}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{item.title}</span>
                    <span className={`text-xs font-medium shrink-0 ${tagColor}`}>
                      {item.area}
                    </span>
                  </div>
                  <p className="text-xs text-muted-token mt-1">{item.detail}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="app-surface rounded-2xl p-5" aria-labelledby="syl-summary-heading">
          <div className="flex items-center justify-between mb-4">
            <h2 id="syl-summary-heading" className="text-base font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              Banking Syllabus Mastery
            </h2>
            <button
              type="button"
              onClick={() => onGoToTab("syllabus")}
              className="text-xs font-medium text-emerald-400 hover:underline"
            >
              Open Syllabus →
            </button>
          </div>
          <div className="space-y-4">
            {subjectStats.map((s) => (
              <div key={s.subject} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{s.subject}</span>
                  <span className="text-xs text-muted-token">
                    {s.mastered}/{s.total} mastered · {s.completionPct}% weighted
                    {s.avgAccuracy > 0 ? ` · ${s.avgAccuracy}% acc` : ""}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full app-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${s.completionPct}%` }}
                  />
                </div>
                {s.revisionCount > 0 && (
                  <p className="text-xs text-amber-400">
                    {s.revisionCount} topic{s.revisionCount > 1 ? "s" : ""} flagged for revision
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="app-surface rounded-2xl p-5" aria-labelledby="weight-chart-title">
          <h2 id="weight-chart-title" className="text-base font-semibold flex items-center gap-2 mb-4">
            <TrendingDown className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            Weight Trend &amp; 7-Day Moving Average
          </h2>
          {weightSeries.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weightSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.35} />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis domain={["dataMin - 1", "dataMax + 1"]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <ReferenceLine
                    y={settings.goalWeightKg}
                    stroke="#10b981"
                    strokeDasharray="4 4"
                    label={{ value: `Goal ${settings.goalWeightKg}kg`, position: "insideBottomRight", fill: "#10b981", fontSize: 11 }}
                  />
                  <Line type="monotone" dataKey="weight" name="Morning (kg)" stroke="#94a3b8" strokeWidth={1.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="movingAvg" name="7-Day Avg" stroke="#38bdf8" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-muted-token py-16 text-center">
              Log your morning weight to see your 7-day rolling trendline.
            </p>
          )}
        </section>

        <section className="app-surface rounded-2xl p-5" aria-labelledby="study-chart-title">
          <h2 id="study-chart-title" className="text-base font-semibold flex items-center gap-2 mb-4">
            <BookOpen className="w-4 h-4 text-sky-400" aria-hidden="true" />
            Daily Study Hours by Subject (Last 14 Logs)
          </h2>
          {studySeries.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.35} />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Quant" stackId="a" fill="#10b981" />
                  <Bar dataKey="Reasoning" stackId="a" fill="#38bdf8" />
                  <Bar dataKey="English" stackId="a" fill="#a78bfa" />
                  <Bar dataKey="GA" stackId="a" fill="#f59e0b" />
                  <Bar dataKey="Mocks" stackId="a" fill="#f43f5e" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-muted-token py-16 text-center">
              Log daily study hours to track subject balance across the week.
            </p>
          )}
        </section>
      </div>

      {/* Diet Consistency Chart */}
      <section className="app-surface rounded-2xl p-5" aria-labelledby="diet-chart-title">
        <h2 id="diet-chart-title" className="text-base font-semibold mb-4">
          Diet Consistency: Protein (g) vs Calories (Last 14 Logs)
        </h2>
        {dietSeries.length > 0 ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={dietSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.35} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <ReferenceLine
                  yAxisId="left"
                  y={settings.proteinFloorG}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                />
                <Bar yAxisId="left" dataKey="protein" name="Protein (g)" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="calories" name="Calories" stroke="#38bdf8" strokeWidth={2} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm text-muted-token py-12 text-center">
            No diet logs yet — tap quick presets in Daily Log to populate this chart.
          </p>
        )}
      </section>

      {/* Accessible Data Table */}
      {last7.length > 0 && (
        <section className="app-surface rounded-2xl p-5 overflow-x-auto">
          <h2 className="text-base font-semibold mb-3">Recent 7-Day Log Table</h2>
          <table className="w-full text-sm text-left border-collapse">
            <caption className="sr-only">Recent 7 days of diet, workout, weight, and study logs</caption>
            <thead>
              <tr className="border-b border-token text-xs uppercase text-muted-token">
                <th scope="col" className="py-2 pr-4">Date</th>
                <th scope="col" className="py-2 pr-4">Day Type</th>
                <th scope="col" className="py-2 pr-4">Weight</th>
                <th scope="col" className="py-2 pr-4">Calories / Protein</th>
                <th scope="col" className="py-2 pr-4">Steps</th>
                <th scope="col" className="py-2 pr-4">Workout</th>
                <th scope="col" className="py-2">Study (h)</th>
              </tr>
            </thead>
            <tbody>
              {[...last7].reverse().map((l) => {
                const totalH = l.quantH + l.reasoningH + l.englishH + l.gaH + l.mocksH;
                return (
                  <tr key={l.date} className="border-b border-token/60">
                    <td className="py-2.5 pr-4 font-medium whitespace-nowrap">{l.date}</td>
                    <td className="py-2.5 pr-4 whitespace-nowrap">
                      {l.dayType}
                      {l.isMondayFast ? " (Fast)" : l.isVegDay ? " (Veg)" : ""}
                    </td>
                    <td className="py-2.5 pr-4">{l.weightKg ? `${l.weightKg} kg` : "—"}</td>
                    <td className="py-2.5 pr-4">
                      {l.calories} kcal / {l.protein}g
                    </td>
                    <td className="py-2.5 pr-4">{l.steps.toLocaleString()}</td>
                    <td className="py-2.5 pr-4">
                      {l.dayType === "Rest" ? "Rest" : l.workoutDone ? "Done" : "Pending"}
                    </td>
                    <td className="py-2.5">{totalH.toFixed(1)}h</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
};
