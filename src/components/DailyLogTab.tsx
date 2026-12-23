import React, { useEffect, useState } from "react";
import { Check, Minus, Plus, RotateCcw, Save } from "lucide-react";
import { buildEmptyLog, FOOD_PRESETS, WORKOUT_TEMPLATES } from "../data/seedData";
import type { DailyLog, DayType, UserSettings } from "../types";
import { getCalorieTargetForDay } from "../utils/analytics";

interface DailyLogTabProps {
  logs: DailyLog[];
  settings: UserSettings;
  onSaveLog: (log: DailyLog) => Promise<void>;
}

const DAY_TYPES: DayType[] = ["Gym A", "Gym B", "Gym C", "Easy Run", "Rest"];

export const DailyLogTab: React.FC<DailyLogTabProps> = ({
  logs,
  settings,
  onSaveLog,
}) => {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [form, setForm] = useState<DailyLog>(() => {
    const existing = logs.find((l) => l.date === todayStr);
    return existing ? existing : buildEmptyLog(todayStr);
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const existing = logs.find((l) => l.date === selectedDate);
    setForm(existing ? existing : buildEmptyLog(selectedDate));
  }, [selectedDate, logs]);

  const previousSameWorkout = logs
    .filter((l) => l.date < selectedDate && l.dayType === form.dayType && l.workoutDone)
    .slice(-1)[0];

  const handleDayTypeChange = (dayType: DayType) => {
    const templates =
      dayType === "Gym A" || dayType === "Gym B" || dayType === "Gym C"
        ? WORKOUT_TEMPLATES[dayType]
        : [];
    const shouldReplaceExercises =
      templates.length > 0 &&
      (form.exercises.length === 0 || form.exercises[0]?.id !== templates[0]?.id);

    setForm((prev) => ({
      ...prev,
      dayType,
      exercises: shouldReplaceExercises
        ? templates.map((t) => ({
            id: t.id,
            name: t.name,
            sets: Array.from({ length: t.targetSets }, () => ({ weightKg: 0, reps: 0 })),
          }))
        : dayType === "Easy Run" || dayType === "Rest"
        ? []
        : prev.exercises,
    }));
  };

  const adjustPreset = (presetId: string, delta: 1 | -1) => {
    const preset = FOOD_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setForm((prev) => {
      const currentCount = prev.presetCounts[presetId] ?? 0;
      if (delta === -1 && currentCount <= 0) return prev;
      const nextCount = currentCount + delta;
      return {
        ...prev,
        presetCounts: { ...prev.presetCounts, [presetId]: nextCount },
        calories: Math.max(0, Math.round(prev.calories + preset.calories * delta)),
        protein: Math.max(0, Math.round((prev.protein + preset.protein * delta) * 10) / 10),
        carbs: Math.max(0, Math.round((prev.carbs + preset.carbs * delta) * 10) / 10),
        fat: Math.max(0, Math.round((prev.fat + preset.fat * delta) * 10) / 10),
        fibre: Math.max(0, Math.round((prev.fibre + preset.fibre * delta) * 10) / 10),
        foodSpendInr: Math.max(0, Math.round((prev.foodSpendInr + preset.costInr * delta) * 10) / 10),
      };
    });
  };

  const handleSetChange = (exIdx: number, setIdx: number, field: "weightKg" | "reps", val: number) => {
    setForm((prev) => {
      const nextExercises = prev.exercises.map((ex, i) => {
        if (i !== exIdx) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s, j) => (j === setIdx ? { ...s, [field]: val } : s)),
        };
      });
      return { ...prev, exercises: nextExercises };
    });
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

  const targetCal = getCalorieTargetForDay(form, settings);
  const totalStudyH = form.quantH + form.reasoningH + form.englishH + form.gaH + form.mocksH;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header Controls */}
      <div className="app-surface rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label htmlFor="log-date" className="block text-xs font-medium text-muted-token mb-1">
                Log Date
              </label>
              <input
                id="log-date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="app-muted border border-token rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-muted-token mb-1">Day Type</span>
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

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isVegDay}
                onChange={(e) => setForm((p) => ({ ...p, isVegDay: e.target.checked }))}
                className="w-4 h-4 rounded"
              />
              Veg Day (Mon/Thu)
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isMondayFast}
                onChange={(e) => setForm((p) => ({ ...p, isMondayFast: e.target.checked }))}
                className="w-4 h-4 rounded"
              />
              Monday Fast (till 4–5 PM)
            </label>
          </div>
        </div>
      </div>

      {/* Diet + Body */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 app-surface rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold">Diet Quick-Tap Presets (Kolhapur Plan)</h2>
              <p className="text-xs text-muted-token">
                Target today: <strong>{targetCal} kcal</strong> · <strong>{settings.proteinTargetG}g protein</strong> (floor {settings.proteinFloorG}g) · <strong>{settings.fibreTargetG}g fibre</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setForm((p) => ({
                  ...p,
                  calories: 0,
                  protein: 0,
                  carbs: 0,
                  fat: 0,
                  fibre: 0,
                  foodSpendInr: 0,
                  presetCounts: {},
                }))
              }
              className="text-xs text-muted-token hover:text-rose-400 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Diet
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {FOOD_PRESETS.filter((p) => !form.isVegDay || p.vegFriendly).map((preset) => {
              const count = form.presetCounts[preset.id] ?? 0;
              return (
                <div
                  key={preset.id}
                  className="app-muted rounded-xl px-3 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{preset.label}</p>
                    <p className="text-xs text-muted-token">
                      {preset.calories} kcal · {preset.protein}g P
                      {preset.fibre > 0 ? ` · ${preset.fibre}g Fib` : ""}
                      {preset.costInr > 0 ? ` · ₹${preset.costInr}` : " · Mess"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {count > 0 && (
                      <button
                        type="button"
                        aria-label={`Remove ${preset.label}`}
                        onClick={() => adjustPreset(preset.id, -1)}
                        className="w-7 h-7 rounded-lg bg-slate-700/50 hover:bg-slate-600/60 flex items-center justify-center"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                    {count > 0 && (
                      <span className="text-xs font-bold w-5 text-center">{count}</span>
                    )}
                    <button
                      type="button"
                      aria-label={`Add ${preset.label}`}
                      onClick={() => adjustPreset(preset.id, 1)}
                      className="w-7 h-7 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 pt-2">
            <div>
              <label htmlFor="in-cal" className="block text-xs text-muted-token mb-1">Calories</label>
              <input id="in-cal" type="number" min={0} step="any" value={form.calories} onChange={(e) => setForm((p) => ({ ...p, calories: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-lg px-2.5 py-1.5 text-sm" />
            </div>
            <div>
              <label htmlFor="in-pro" className="block text-xs text-muted-token mb-1">Protein (g)</label>
              <input id="in-pro" type="number" min={0} step="any" value={form.protein} onChange={(e) => setForm((p) => ({ ...p, protein: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-lg px-2.5 py-1.5 text-sm" />
            </div>
            <div>
              <label htmlFor="in-fib" className="block text-xs text-muted-token mb-1">Fibre (g)</label>
              <input id="in-fib" type="number" min={0} step="any" value={form.fibre} onChange={(e) => setForm((p) => ({ ...p, fibre: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-lg px-2.5 py-1.5 text-sm" />
            </div>
            <div>
              <label htmlFor="in-water" className="block text-xs text-muted-token mb-1">Water (L)</label>
              <input id="in-water" type="number" min={0} step="any" value={form.waterL} onChange={(e) => setForm((p) => ({ ...p, waterL: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-lg px-2.5 py-1.5 text-sm" />
            </div>
            <div>
              <label htmlFor="in-steps" className="block text-xs text-muted-token mb-1">Steps</label>
              <input id="in-steps" type="number" min={0} step="1" value={form.steps} onChange={(e) => setForm((p) => ({ ...p, steps: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-lg px-2.5 py-1.5 text-sm" />
            </div>
            <div>
              <label htmlFor="in-spend" className="block text-xs text-muted-token mb-1">Extra Spend (₹)</label>
              <input id="in-spend" type="number" min={0} step="any" value={form.foodSpendInr} onChange={(e) => setForm((p) => ({ ...p, foodSpendInr: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-lg px-2.5 py-1.5 text-sm" />
            </div>
          </div>
        </section>

        {/* Body + Banking Study */}
        <section className="app-surface rounded-2xl p-5 space-y-5">
          <div>
            <h2 className="text-base font-semibold mb-3">Morning Measurements</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="in-weight" className="block text-xs text-muted-token mb-1">Weight (kg)</label>
                <input
                  id="in-weight"
                  type="number"
                  step="any"
                  placeholder="86.5"
                  value={form.weightKg ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, weightKg: e.target.value ? Number(e.target.value) : null }))
                  }
                  className="w-full app-muted border border-token rounded-lg px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="in-waist" className="block text-xs text-muted-token mb-1">Navel Waist (cm)</label>
                <input
                  id="in-waist"
                  type="number"
                  step="any"
                  placeholder="95.0"
                  value={form.waistCm ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, waistCm: e.target.value ? Number(e.target.value) : null }))
                  }
                  className="w-full app-muted border border-token rounded-lg px-2.5 py-1.5 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-token pt-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold">Banking Study Hours</h2>
              <span className="text-xs font-semibold text-sky-400">Total: {totalStudyH.toFixed(1)}h</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="st-quant" className="block text-xs text-muted-token mb-1">Quant (h)</label>
                <input id="st-quant" type="number" min={0} step="any" value={form.quantH} onChange={(e) => setForm((p) => ({ ...p, quantH: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-lg px-2.5 py-1.5 text-sm" />
              </div>
              <div>
                <label htmlFor="st-reason" className="block text-xs text-muted-token mb-1">Reasoning (h)</label>
                <input id="st-reason" type="number" min={0} step="any" value={form.reasoningH} onChange={(e) => setForm((p) => ({ ...p, reasoningH: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-lg px-2.5 py-1.5 text-sm" />
              </div>
              <div>
                <label htmlFor="st-eng" className="block text-xs text-muted-token mb-1">English (h)</label>
                <input id="st-eng" type="number" min={0} step="any" value={form.englishH} onChange={(e) => setForm((p) => ({ ...p, englishH: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-lg px-2.5 py-1.5 text-sm" />
              </div>
              <div>
                <label htmlFor="st-ga" className="block text-xs text-muted-token mb-1">GA / Banking (h)</label>
                <input id="st-ga" type="number" min={0} step="any" value={form.gaH} onChange={(e) => setForm((p) => ({ ...p, gaH: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-lg px-2.5 py-1.5 text-sm" />
              </div>
              <div>
                <label htmlFor="st-mockh" className="block text-xs text-muted-token mb-1">Mock + Analysis (h)</label>
                <input id="st-mockh" type="number" min={0} step="any" value={form.mocksH} onChange={(e) => setForm((p) => ({ ...p, mocksH: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-lg px-2.5 py-1.5 text-sm" />
              </div>
              <div>
                <label htmlFor="st-acc" className="block text-xs text-muted-token mb-1">Mock Accuracy %</label>
                <input id="st-acc" type="number" min={0} max={100} placeholder="82" value={form.mockAccuracy ?? ""} onChange={(e) => setForm((p) => ({ ...p, mockAccuracy: e.target.value ? Number(e.target.value) : null }))} className="w-full app-muted border border-token rounded-lg px-2.5 py-1.5 text-sm" />
              </div>
            </div>
            <div className="mt-3">
              <label htmlFor="st-score" className="block text-xs text-muted-token mb-1">Mock Score / Notes</label>
              <input id="st-score" type="text" placeholder="e.g. IBPS Clerk Pre #4: 64/100" value={form.mockScore} onChange={(e) => setForm((p) => ({ ...p, mockScore: e.target.value }))} className="w-full app-muted border border-token rounded-lg px-2.5 py-1.5 text-sm" />
            </div>
          </div>
        </section>
      </div>

      {/* Workout Section */}
      <section className="app-surface rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">
              Workout Tracker — {form.dayType}
            </h2>
            <p className="text-xs text-muted-token">
              {form.dayType.startsWith("Gym")
                ? "Hit top of rep range on all sets, then add 2.5 kg next session."
                : form.dayType === "Easy Run"
                ? "Keep pace conversational (Tue 30–35m, Sat 40–45m)."
                : "Active recovery day — target 8–10k steps + 1 clean pull-up practice if feeling fresh."}
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-xl app-muted cursor-pointer">
            <input
              type="checkbox"
              checked={form.workoutDone}
              onChange={(e) => setForm((p) => ({ ...p, workoutDone: e.target.checked }))}
              className="w-4 h-4 rounded"
            />
            <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            Mark Session Complete
          </label>
        </div>

        {form.dayType === "Easy Run" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
            <div>
              <label htmlFor="run-min" className="block text-xs text-muted-token mb-1">Run Duration (min)</label>
              <input id="run-min" type="number" min={0} value={form.runMinutes} onChange={(e) => setForm((p) => ({ ...p, runMinutes: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="run-km" className="block text-xs text-muted-token mb-1">Distance (km)</label>
              <input id="run-km" type="number" min={0} step="any" value={form.runKm} onChange={(e) => setForm((p) => ({ ...p, runKm: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
        )}

        {form.exercises.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {form.exercises.map((ex, exIdx) => {
              const tmpl =
                form.dayType === "Gym A" || form.dayType === "Gym B" || form.dayType === "Gym C"
                  ? WORKOUT_TEMPLATES[form.dayType].find((t) => t.id === ex.id)
                  : undefined;
              const prevEx = previousSameWorkout?.exercises.find((p) => p.id === ex.id);
              const prevSummary = prevEx
                ? prevEx.sets.map((s) => `${s.weightKg}×${s.reps}`).join(", ")
                : null;

              return (
                <div key={ex.id} className="app-muted rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{ex.name}</p>
                      <p className="text-xs text-muted-token">
                        {tmpl ? `${tmpl.targetSets} sets × ${tmpl.repRange} reps · rest ${tmpl.restNote}` : ""}
                      </p>
                    </div>
                    {prevSummary && (
                      <span className="text-xs text-sky-400 shrink-0">Prev: {prevSummary}</span>
                    )}
                  </div>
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
                            onChange={(e) => handleSetChange(exIdx, setIdx, "weightKg", Number(e.target.value))}
                            className="w-full app-surface rounded px-1.5 py-1 text-xs"
                          />
                          <span className="text-xs text-muted-token">×</span>
                          <input
                            aria-label={`${ex.name} Set ${setIdx + 1} reps`}
                            type="number"
                            min={0}
                            placeholder="reps"
                            value={s.reps || ""}
                            onChange={(e) => handleSetChange(exIdx, setIdx, "reps", Number(e.target.value))}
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
        )}

        <div>
          <label htmlFor="daily-notes" className="block text-xs text-muted-token mb-1">Daily Notes / Mentor Check-in Notes</label>
          <textarea
            id="daily-notes"
            rows={2}
            placeholder="Energy level, fasting feel, weak puzzle type, or Infynow weekly task note..."
            value={form.notes}
            onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
            className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition disabled:opacity-60"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            {saving ? "Saving..." : `Save Log (${selectedDate})`}
          </button>
        </div>
      </section>
    </form>
  );
};
