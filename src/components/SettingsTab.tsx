import React, { useEffect, useRef, useState } from "react";
import { Download, RotateCcw, Save, Trash2, Upload } from "lucide-react";
import type { BackupPayload, DailyLog, UserSettings } from "../types";

interface SettingsTabProps {
  settings: UserSettings;
  logs: DailyLog[];
  onSaveSettings: (s: UserSettings) => Promise<void>;
  onExportBackup: () => Promise<void>;
  onImportBackup: (payload: BackupPayload) => Promise<void>;
  onLoadSampleData: () => Promise<void>;
  onClearLogs: () => Promise<void>;
  onResetSyllabus: () => Promise<void>;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  logs,
  onSaveSettings,
  onExportBackup,
  onImportBackup,
  onLoadSampleData,
  onClearLogs,
  onResetSyllabus,
}) => {
  const [form, setForm] = useState<UserSettings>(settings);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const dietLogs = logs.filter((l) => l.calories > 0 || l.foodSpendInr > 0);
  const avgDailyExtraSpend =
    dietLogs.length > 0
      ? Math.round(dietLogs.reduce((s, l) => s + l.foodSpendInr, 0) / dietLogs.length)
      : 0;
  const projectedMonthly = form.messMonthlyInr + avgDailyExtraSpend * 30;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveSettings(form);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = JSON.parse(text) as BackupPayload;
    await onImportBackup(parsed);
    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="app-surface rounded-2xl p-5 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Targets, Budget &amp; Theme</h2>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            Save Targets
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="set-sw" className="block text-xs text-muted-token mb-1">Start Weight (kg)</label>
            <input id="set-sw" type="number" step="0.5" value={form.startWeightKg} onChange={(e) => setForm((p) => ({ ...p, startWeightKg: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="set-gw" className="block text-xs text-muted-token mb-1">Goal Weight (kg)</label>
            <input id="set-gw" type="number" step="0.5" value={form.goalWeightKg} onChange={(e) => setForm((p) => ({ ...p, goalWeightKg: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="set-pt" className="block text-xs text-muted-token mb-1">Protein Target (g)</label>
            <input id="set-pt" type="number" value={form.proteinTargetG} onChange={(e) => setForm((p) => ({ ...p, proteinTargetG: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="set-pf" className="block text-xs text-muted-token mb-1">Protein Floor (g)</label>
            <input id="set-pf" type="number" value={form.proteinFloorG} onChange={(e) => setForm((p) => ({ ...p, proteinFloorG: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="set-gc" className="block text-xs text-muted-token mb-1">Gym Day Calories</label>
            <input id="set-gc" type="number" value={form.gymCalories} onChange={(e) => setForm((p) => ({ ...p, gymCalories: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="set-rc" className="block text-xs text-muted-token mb-1">Run Day Calories</label>
            <input id="set-rc" type="number" value={form.runCalories} onChange={(e) => setForm((p) => ({ ...p, runCalories: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="set-rst" className="block text-xs text-muted-token mb-1">Rest Day Calories</label>
            <input id="set-rst" type="number" value={form.restCalories} onChange={(e) => setForm((p) => ({ ...p, restCalories: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="set-fib" className="block text-xs text-muted-token mb-1">Fibre Target (g)</label>
            <input id="set-fib" type="number" value={form.fibreTargetG} onChange={(e) => setForm((p) => ({ ...p, fibreTargetG: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="set-stp" className="block text-xs text-muted-token mb-1">Daily Steps Goal</label>
            <input id="set-stp" type="number" step={500} value={form.stepsTarget} onChange={(e) => setForm((p) => ({ ...p, stepsTarget: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="set-study" className="block text-xs text-muted-token mb-1">Weekly Study Goal (h)</label>
            <input id="set-study" type="number" value={form.weeklyStudyTargetH} onChange={(e) => setForm((p) => ({ ...p, weeklyStudyTargetH: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="set-mess" className="block text-xs text-muted-token mb-1">Monthly Mess Fee (₹)</label>
            <input id="set-mess" type="number" value={form.messMonthlyInr} onChange={(e) => setForm((p) => ({ ...p, messMonthlyInr: Number(e.target.value) }))} className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="set-theme" className="block text-xs text-muted-token mb-1">Color Theme</label>
            <select
              id="set-theme"
              value={form.theme}
              onChange={(e) => setForm((p) => ({ ...p, theme: e.target.value as UserSettings["theme"] }))}
              className="w-full app-muted border border-token rounded-xl px-3 py-2 text-sm"
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
              <option value="system">System Default</option>
            </select>
          </div>
        </div>
      </form>

      {/* Kolhapur Budget Summary */}
      <section className="app-surface rounded-2xl p-5">
        <h2 className="text-base font-semibold">Kolhapur Monthly Food Spend Estimate</h2>
        <p className="text-sm text-muted-token mt-1">
          Mess fixed: <strong>₹{form.messMonthlyInr.toLocaleString()}</strong> + Avg logged extras (<strong>₹{avgDailyExtraSpend}/day</strong> × 30) ={" "}
          <strong className="text-emerald-400">₹{projectedMonthly.toLocaleString()} / month</strong>.
        </p>
      </section>

      {/* Backup & Restore */}
      <section className="app-surface rounded-2xl p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold">₹0 Backup, Restore &amp; Demo Controls</h2>
          <p className="text-xs text-muted-token mt-1">
            All data lives locally in your browser&apos;s IndexedDB. Export a weekly JSON backup to Google Drive so you can restore across phone and laptop anytime.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Export Full Backup (.json)
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl app-muted hover:opacity-80 text-sm font-medium border border-token"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            Import Backup (.json)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="sr-only"
          />

          <button
            type="button"
            onClick={onLoadSampleData}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl app-muted hover:opacity-80 text-sm font-medium border border-token"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Load 14-Day Sample Data
          </button>

          <button
            type="button"
            onClick={onClearLogs}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-500/40 text-rose-400 hover:bg-rose-500/10 text-sm font-medium"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            Clear Daily Logs
          </button>

          <button
            type="button"
            onClick={onResetSyllabus}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-amber-500/40 text-amber-400 hover:bg-amber-500/10 text-sm font-medium"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Reset Syllabus Progress
          </button>
        </div>
      </section>
    </div>
  );
};
