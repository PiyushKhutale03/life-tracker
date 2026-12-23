import React, { useEffect, useState } from "react";
import {
  Activity,
  Award,
  BarChart3,
  Check,
  Dumbbell,
  Minus,
  Plus,
  Save,
  Settings2,
  Trash2,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { buildEmptyLog, WORKOUT_TEMPLATES } from "../data/seedData";
import type { WorkoutTemplateMap } from "../db/storage";
import type {
  BodyPart,
  DailyLog,
  DayType,
  ExerciseLog,
  ExerciseTemplate,
} from "../types";
import {
  buildBodyPartSeries,
  buildBodyPartWeeklySummary,
  buildExerciseSeries,
  checkOverloadReady,
} from "../utils/analytics";

interface WorkoutTabProps {
  logs: DailyLog[];
  templates: WorkoutTemplateMap;
  onSaveLog: (log: DailyLog) => Promise<void>;
  onSaveTemplates: (next: WorkoutTemplateMap) => Promise<void>;
}

const DAY_TYPES: DayType[] = ["Gym A", "Gym B", "Gym C", "Easy Run", "Rest"];
const BODY_PARTS: BodyPart[] = ["Shoulders", "Back", "Chest", "Arms", "Legs"];

const WEEK_NOTES: Record<1 | 2 | 3 | 4, string> = {
  1: "Week 1 (Baseline): Keep 2–3 reps in reserve (RIR) and lock in clean form.",
  2: "Week 2 (Build): Add 1–2 reps per set or +2.5 kg where Week 1 felt smooth.",
  3: "Week 3 (Peak): Push last sets to 1–2 RIR and add +1 set to Lateral Raises, Pulldowns & Pull-Ups.",
  4: "Week 4 (Deload): Cut working sets by ~50% and drop weights by ~10% to recover fatigue.",
};

export const WorkoutTab: React.FC<WorkoutTabProps> = ({
  logs,
  templates,
  onSaveLog,
  onSaveTemplates,
}) => {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [form, setForm] = useState<DailyLog>(() => {
    const existing = logs.find((l) => l.date === todayStr);
    return existing ? existing : buildEmptyLog(todayStr, templates);
  });
  const [saving, setSaving] = useState(false);

  // Analytics selection
  const [chartMode, setChartMode] = useState<"bodyPart" | "exercise">("bodyPart");
  const [selectedBodyPart, setSelectedBodyPart] = useState<BodyPart>("Shoulders");
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>("lateral-raise-a");

  // Custom exercise editor state
  const [showCustomManager, setShowCustomManager] = useState(false);
  const [customDay, setCustomDay] = useState<"Gym A" | "Gym B" | "Gym C">("Gym A");
  const [customName, setCustomName] = useState("");
  const [customBodyPart, setCustomBodyPart] = useState<BodyPart>("Shoulders");
  const [customSets, setCustomSets] = useState(3);
  const [customReps, setCustomReps] = useState("10-12");

  useEffect(() => {
    const existing = logs.find((l) => l.date === selectedDate);
    setForm(existing ? existing : buildEmptyLog(selectedDate, templates));
  }, [selectedDate, logs, templates]);

  const previousSameWorkout = logs
    .filter((l) => l.date < selectedDate && l.dayType === form.dayType && l.workoutDone)
    .slice(-1)[0];

  const cycleWeek = form.cycleWeek ?? 1;

  const syncExercisesForDay = (dayType: "Gym A" | "Gym B" | "Gym C"): ExerciseLog[] =>
    templates[dayType].map((t) => ({
      id: t.id,
      name: t.name,
      bodyPart: t.bodyPart,
      sets: Array.from({ length: t.targetSets }, () => ({ weightKg: 0, reps: 0 })),
    }));

  const handleDayTypeChange = (dayType: DayType) => {
    setForm((prev) => {
      if (dayType === "Gym A" || dayType === "Gym B" || dayType === "Gym C") {
        const tmplList = templates[dayType];
        const alreadySameDay =
          prev.dayType === dayType && prev.exercises.length === tmplList.length;
        return {
          ...prev,
          dayType,
          exercises: alreadySameDay ? prev.exercises : syncExercisesForDay(dayType),
        };
      }
      return {
        ...prev,
        dayType,
        exercises: [],
      };
    });
  };

  const handleCycleWeekChange = (week: 1 | 2 | 3 | 4) => {
    setForm((prev) => ({
      ...prev,
      cycleWeek: week,
      isDeload: week === 4,
    }));
  };

  const applyDeloadAuto = () => {
    setForm((prev) => ({
      ...prev,
      cycleWeek: 4,
      isDeload: true,
      exercises: prev.exercises.map((ex) => {
        const prevEx = previousSameWorkout?.exercises.find((p) => p.id === ex.id);
        const halfSetCount = Math.max(1, Math.ceil(ex.sets.length / 2));
        return {
          ...ex,
          sets: Array.from({ length: halfSetCount }, (_, idx) => {
            const ref = prevEx?.sets[idx] ?? ex.sets[idx] ?? { weightKg: 0, reps: 0 };
            const deloadWeight =
              ref.weightKg > 0 ? Math.round(ref.weightKg * 0.9 * 2) / 2 : 0;
            return { weightKg: deloadWeight, reps: ref.reps };
          }),
        };
      }),
    }));
  };

  const applyOverloadToExercise = (exIdx: number, addKg: number) => {
    setForm((prev) => {
      const next = prev.exercises.map((ex, i) => {
        if (i !== exIdx) return ex;
        const prevEx = previousSameWorkout?.exercises.find((p) => p.id === ex.id);
        return {
          ...ex,
          sets: ex.sets.map((s, j) => {
            const baseW = prevEx?.sets[j]?.weightKg ?? s.weightKg;
            return {
              weightKg: baseW > 0 ? Number((baseW + addKg).toFixed(1)) : addKg,
              reps: s.reps || prevEx?.sets[j]?.reps || 0,
            };
          }),
        };
      });
      return { ...prev, exercises: next };
    });
  };

  const handleSetChange = (
    exIdx: number,
    setIdx: number,
    field: "weightKg" | "reps",
    val: number
  ) => {
    setForm((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex, i) =>
        i !== exIdx
          ? ex
          : {
              ...ex,
              sets: ex.sets.map((s, j) => (j === setIdx ? { ...s, [field]: val } : s)),
            }
      ),
    }));
  };

  const adjustSetCount = (exIdx: number, delta: 1 | -1) => {
    setForm((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex, i) => {
        if (i !== exIdx) return ex;
        if (delta === -1 && ex.sets.length <= 1) return ex;
        if (delta === 1) {
          const last = ex.sets[ex.sets.length - 1] ?? { weightKg: 0, reps: 0 };
          return { ...ex, sets: [...ex.sets, { ...last }] };
        }
        return { ...ex, sets: ex.sets.slice(0, -1) };
      }),
    }));
  };

  const handleAddCustomExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const newItem: ExerciseTemplate = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      bodyPart: customBodyPart,
      targetSets: Math.max(1, Math.min(8, customSets)),
      repRange: customReps.trim() || "8-12",
      restNote: "90s",
      isCustom: true,
    };
    const nextTemplates: WorkoutTemplateMap = {
      ...templates,
      [customDay]: [...templates[customDay], newItem],
    };
    await onSaveTemplates(nextTemplates);
    if (form.dayType === customDay) {
      setForm((prev) => ({
        ...prev,
        exercises: [
          ...prev.exercises,
          {
            id: newItem.id,
            name: newItem.name,
            bodyPart: newItem.bodyPart,
            sets: Array.from({ length: newItem.targetSets }, () => ({ weightKg: 0, reps: 0 })),
          },
        ],
      }));
    }
    setCustomName("");
  };

  const handleDeleteTemplateExercise = async (
    day: "Gym A" | "Gym B" | "Gym C",
    exId: string
  ) => {
    const nextTemplates: WorkoutTemplateMap = {
      ...templates,
      [day]: templates[day].filter((t) => t.id !== exId),
    };
    await onSaveTemplates(nextTemplates);
    if (form.dayType === day) {
      setForm((prev) => ({
        ...prev,
        exercises: prev.exercises.filter((e) => e.id !== exId),
      }));
    }
  };

  const handleResetTemplates = async () => {
    await onSaveTemplates(WORKOUT_TEMPLATES);
    if (form.dayType === "Gym A" || form.dayType === "Gym B" || form.dayType === "Gym C") {
      setForm((prev) => ({
        ...prev,
        exercises: syncExercisesForDay(form.dayType as "Gym A" | "Gym B" | "Gym C"),
      }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveLog({ ...form, updatedAt: new Date().toISOString() });
    } finally {
      setSaving(false);
    }
  };

  // Analytics data
  const bodyPartSummaries = buildBodyPartWeeklySummary(logs, templates);
  const bodyPartChartData = buildBodyPartSeries(logs, selectedBodyPart, templates);
  const allExercisesFlat: ExerciseTemplate[] = [
    ...templates["Gym A"],
    ...templates["Gym B"],
    ...templates["Gym C"],
  ];
  const exerciseChartData = buildExerciseSeries(logs, selectedExerciseId);

  return (
    <div className="space-y-6">
      {/* Body-Part Growth Overview Cards */}
      <section aria-labelledby="bp-summary-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="bp-summary-heading" className="text-base font-semibold flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            Body-Part Strength &amp; Weekly Sets (Tap to Graph)
          </h2>
          <span className="text-xs text-muted-token">
            V-Taper focus: Shoulders / Back / Chest high · Legs low-glute maintenance
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {bodyPartSummaries.map((bp) => {
            const selected = chartMode === "bodyPart" && selectedBodyPart === bp.bodyPart;
            return (
              <button
                key={bp.bodyPart}
                type="button"
                onClick={() => {
                  setChartMode("bodyPart");
                  setSelectedBodyPart(bp.bodyPart);
                }}
                className={`text-left app-surface rounded-2xl p-3.5 transition ${
                  selected ? "ring-2 ring-emerald-500" : "hover:opacity-90"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">{bp.bodyPart}</span>
                  <span className="text-[11px] text-emerald-400 font-bold">
                    {bp.weeklySets} sets/wk
                  </span>
                </div>
                <p className="text-lg font-bold mt-1.5">
                  {bp.latestEst1RM > 0 ? `${bp.latestEst1RM} kg` : "—"}
                </p>
                <p className="text-[11px] text-muted-token mt-0.5">
                  Est. 1RM{" "}
                  {bp.delta1RM !== 0 && (
                    <span className={bp.delta1RM > 0 ? "text-emerald-400 font-medium" : "text-amber-400"}>
                      ({bp.delta1RM > 0 ? `+${bp.delta1RM}` : bp.delta1RM} kg)
                    </span>
                  )}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Body Part & Exercise Growth Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="app-surface rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              Strength &amp; Volume Growth
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Chart grouping mode"
                value={chartMode}
                onChange={(e) => setChartMode(e.target.value as "bodyPart" | "exercise")}
                className="app-muted border border-token rounded-lg px-2.5 py-1 text-xs"
              >
                <option value="bodyPart">By Body Part</option>
                <option value="exercise">By Exercise</option>
              </select>

              {chartMode === "bodyPart" ? (
                <select
                  aria-label="Select body part"
                  value={selectedBodyPart}
                  onChange={(e) => setSelectedBodyPart(e.target.value as BodyPart)}
                  className="app-muted border border-token rounded-lg px-2.5 py-1 text-xs"
                >
                  {BODY_PARTS.map((bp) => (
                    <option key={bp} value={bp}>{bp}</option>
                  ))}
                </select>
              ) : (
                <select
                  aria-label="Select exercise"
                  value={selectedExerciseId}
                  onChange={(e) => setSelectedExerciseId(e.target.value)}
                  className="app-muted border border-token rounded-lg px-2.5 py-1 text-xs max-w-44"
                >
                  {allExercisesFlat.map((ex) => (
                    <option key={ex.id} value={ex.id}>{ex.name}</option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {chartMode === "bodyPart" ? (
            bodyPartChartData.length > 0 ? (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={bodyPartChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.35} />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="bestEst1RM" name="Best Est. 1RM (kg)" stroke="#10b981" strokeWidth={2.5} />
                    <Line yAxisId="right" type="monotone" dataKey="volumeKg" name="Volume (kg)" stroke="#38bdf8" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-sm text-muted-token py-16 text-center">
                No {selectedBodyPart} sets logged yet. Save a workout below to chart growth.
              </p>
            )
          ) : exerciseChartData.length > 0 ? (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={exerciseChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.35} />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="est1RM" name="Est. 1RM (kg)" stroke="#10b981" strokeWidth={2.5} />
                  <Line yAxisId="left" type="monotone" dataKey="topWeightKg" name="Top Weight (kg)" stroke="#f59e0b" strokeWidth={2} />
                  <Line yAxisId="right" type="monotone" dataKey="volumeKg" name="Volume (kg)" stroke="#38bdf8" strokeWidth={1.5} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-muted-token py-16 text-center">
              Log this exercise at least once to chart progressive overload.
            </p>
          )}
        </section>

        <section className="app-surface rounded-2xl p-5 space-y-4">
          <h2 className="text-base font-semibold flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-sky-400" aria-hidden="true" />
            Weekly Working Sets &amp; Volume by Body Part
          </h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bodyPartSummaries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.35} />
                <XAxis dataKey="bodyPart" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="weeklySets" name="Weekly Sets" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="weeklyVolumeKg" name="Weekly Volume (kg)" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Session Logger Form */}
      <form onSubmit={handleSave} className="space-y-6">
        <section className="app-surface rounded-2xl p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <label htmlFor="wo-date" className="block text-xs font-medium text-muted-token mb-1">
                  Workout Date
                </label>
                <input
                  id="wo-date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="app-muted border border-token rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-muted-token mb-1">Session Type</span>
                <div className="flex flex-wrap gap-1.5">
                  {DAY_TYPES.map((dt) => (
                    <button
                      key={dt}
                      type="button"
                      onClick={() => handleDayTypeChange(dt)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                        form.dayType === dt
                          ? "bg-emerald-600 text-white"
                          : "app-muted hover:opacity-80"
                      }`}
                    >
                      {dt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCustomManager((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl app-muted border border-token text-xs font-medium hover:opacity-90"
              >
                <Settings2 className="w-3.5 h-3.5" aria-hidden="true" />
                {showCustomManager ? "Hide Custom Exercises" : "Manage / Add Custom Exercises"}
              </button>

              <label className="inline-flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-xl app-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.workoutDone}
                  onChange={(e) => setForm((p) => ({ ...p, workoutDone: e.target.checked }))}
                  className="w-4 h-4 rounded"
                />
                <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                Session Complete
              </label>
            </div>
          </div>

          {/* 4-Week Cycle & Deload Bar */}
          <div className="rounded-xl app-muted p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase text-muted-token">
                  4-Week Cycle:
                </span>
                {([1, 2, 3, 4] as const).map((wk) => (
                  <button
                    key={wk}
                    type="button"
                    onClick={() => handleCycleWeekChange(wk)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                      cycleWeek === wk
                        ? wk === 4
                          ? "bg-amber-500 text-slate-950"
                          : "bg-sky-600 text-white"
                        : "app-surface hover:opacity-80"
                    }`}
                  >
                    {wk === 4 ? "Wk 4 (Deload)" : `Wk ${wk}`}
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-token">{WEEK_NOTES[cycleWeek]}</p>
            </div>

            {form.exercises.length > 0 && (
              <button
                type="button"
                onClick={applyDeloadAuto}
                className="px-3.5 py-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-semibold hover:bg-amber-500/30 shrink-0"
              >
                Apply Deload (-10% kg, 50% sets)
              </button>
            )}
          </div>
        </section>

        {/* Custom Exercise Manager */}
        {showCustomManager && (
          <section className="app-surface rounded-2xl p-5 space-y-4 border-sky-500/40">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold">Custom Exercises &amp; Split Editor</h2>
              <button
                type="button"
                onClick={handleResetTemplates}
                className="text-xs text-amber-400 hover:underline"
              >
                Reset Splits to Plan Defaults
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
              <div>
                <label htmlFor="ce-day" className="block text-xs text-muted-token mb-1">Split</label>
                <select
                  id="ce-day"
                  value={customDay}
                  onChange={(e) => setCustomDay(e.target.value as "Gym A" | "Gym B" | "Gym C")}
                  className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm"
                >
                  <option value="Gym A">Gym A</option>
                  <option value="Gym B">Gym B</option>
                  <option value="Gym C">Gym C</option>
                </select>
              </div>
              <div className="lg:col-span-2">
                <label htmlFor="ce-name" className="block text-xs text-muted-token mb-1">Exercise Name</label>
                <input
                  id="ce-name"
                  type="text"
                  placeholder="e.g. Cable Lateral Raise"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ce-bp" className="block text-xs text-muted-token mb-1">Body Part</label>
                <select
                  id="ce-bp"
                  value={customBodyPart}
                  onChange={(e) => setCustomBodyPart(e.target.value as BodyPart)}
                  className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm"
                >
                  {BODY_PARTS.map((bp) => (
                    <option key={bp} value={bp}>{bp}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="ce-sets" className="block text-xs text-muted-token mb-1">Sets</label>
                  <input
                    id="ce-sets"
                    type="number"
                    min={1}
                    max={8}
                    value={customSets}
                    onChange={(e) => setCustomSets(Number(e.target.value))}
                    className="w-full app-muted border border-token rounded-xl px-2.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ce-reps" className="block text-xs text-muted-token mb-1">Reps</label>
                  <input
                    id="ce-reps"
                    type="text"
                    value={customReps}
                    onChange={(e) => setCustomReps(e.target.value)}
                    className="w-full app-muted border border-token rounded-xl px-2.5 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={handleAddCustomExercise}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Exercise
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {(["Gym A", "Gym B", "Gym C"] as const).map((day) => (
                <div key={day} className="app-muted rounded-xl p-3 space-y-2">
                  <p className="text-xs font-bold uppercase text-muted-token">{day}</p>
                  <ul className="space-y-1.5">
                    {templates[day].map((ex) => (
                      <li key={ex.id} className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate">
                          {ex.name} <span className="text-muted-token">({ex.bodyPart})</span>
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove ${ex.name} from ${day}`}
                          onClick={() => handleDeleteTemplateExercise(day, ex.id)}
                          className="text-muted-token hover:text-rose-400 shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Run Logger or Gym Exercises */}
        {form.dayType === "Easy Run" && (
          <section className="app-surface rounded-2xl p-5 space-y-3">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Activity className="w-4 h-4 text-sky-400" aria-hidden="true" />
              Easy Run Session
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
              <div>
                <label htmlFor="wo-run-min" className="block text-xs text-muted-token mb-1">
                  Duration (min) — Tue 30–35 / Sat 40–45
                </label>
                <input
                  id="wo-run-min"
                  type="number"
                  min={0}
                  value={form.runMinutes}
                  onChange={(e) => setForm((p) => ({ ...p, runMinutes: Number(e.target.value) }))}
                  className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="wo-run-km" className="block text-xs text-muted-token mb-1">Distance (km)</label>
                <input
                  id="wo-run-km"
                  type="number"
                  min={0}
                  step="any"
                  value={form.runKm}
                  onChange={(e) => setForm((p) => ({ ...p, runKm: Number(e.target.value) }))}
                  className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>
          </section>
        )}

        {form.dayType === "Rest" && (
          <section className="app-surface rounded-2xl p-5">
            <h2 className="text-base font-semibold">Rest &amp; Recovery Day</h2>
            <p className="text-sm text-muted-token mt-1">
              Target 8,000–10,000 steps today. Optional: 1 clean bodyweight pull-up 3–4 times across the day if upper back isn&apos;t sore.
            </p>
          </section>
        )}

        {form.exercises.length > 0 && (
          <section className="app-surface rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                {form.dayType} Exercises &amp; Double Progression
              </h2>
              {form.isDeload && (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300">
                  DELOAD ACTIVE
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {form.exercises.map((ex, exIdx) => {
                const tmpl =
                  form.dayType === "Gym A" || form.dayType === "Gym B" || form.dayType === "Gym C"
                    ? templates[form.dayType].find((t) => t.id === ex.id)
                    : undefined;
                const prevEx = previousSameWorkout?.exercises.find((p) => p.id === ex.id);
                const prevSummary = prevEx
                  ? prevEx.sets.map((s) => `${s.weightKg}×${s.reps}`).join(", ")
                  : null;
                const overloadReady =
                  !form.isDeload &&
                  prevEx &&
                  tmpl &&
                  checkOverloadReady(prevEx.sets, tmpl.repRange);

                return (
                  <div key={ex.id} className="app-muted rounded-xl p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-sm font-semibold">{ex.name}</p>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-700/60 text-sky-300">
                            {ex.bodyPart ?? tmpl?.bodyPart ?? "Upper"}
                          </span>
                        </div>
                        <p className="text-xs text-muted-token">
                          {tmpl
                            ? `${tmpl.targetSets} sets × ${tmpl.repRange} reps · rest ${tmpl.restNote}`
                            : `${ex.sets.length} sets`}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          aria-label={`Remove set from ${ex.name}`}
                          onClick={() => adjustSetCount(exIdx, -1)}
                          className="p-1 rounded-lg app-surface hover:opacity-80"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Add set to ${ex.name}`}
                          onClick={() => adjustSetCount(exIdx, 1)}
                          className="p-1 rounded-lg app-surface hover:opacity-80"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {prevSummary && (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-sky-400">Prev: {prevSummary}</span>
                        {overloadReady && (
                          <button
                            type="button"
                            onClick={() => applyOverloadToExercise(exIdx, 2.5)}
                            className="px-2 py-0.5 rounded-md bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 font-semibold hover:bg-emerald-600/30"
                          >
                            PR Ready: +2.5 kg
                          </button>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {ex.sets.map((s, setIdx) => (
                        <div key={setIdx} className="rounded-lg border border-token p-2 space-y-1">
                          <span className="block text-[11px] text-muted-token">Set {setIdx + 1}</span>
                          <div className="flex items-center gap-1">
                            <input
                              aria-label={`${ex.name} Set ${setIdx + 1} weight kg`}
                              type="number"
                              min={0}
                              step="any"
                              placeholder="kg"
                              value={s.weightKg || ""}
                              onChange={(e) =>
                                handleSetChange(exIdx, setIdx, "weightKg", Number(e.target.value))
                              }
                              className="w-full app-surface rounded px-1.5 py-1 text-xs"
                            />
                            <span className="text-xs text-muted-token">×</span>
                            <input
                              aria-label={`${ex.name} Set ${setIdx + 1} reps`}
                              type="number"
                              min={0}
                              placeholder="reps"
                              value={s.reps || ""}
                              onChange={(e) =>
                                handleSetChange(exIdx, setIdx, "reps", Number(e.target.value))
                              }
                              className="w-full app-surface rounded px-1.5 py-1 text-xs"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition disabled:opacity-60"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            {saving ? "Saving..." : `Save Workout (${selectedDate})`}
          </button>
        </div>
      </form>
    </div>
  );
};
