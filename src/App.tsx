import React, { useEffect, useState } from "react";
import {
  Activity,
  BookOpen,
  CalendarCheck2,
  Camera,
  Dumbbell,
  LayoutDashboard,
  Moon,
  Settings,
  Sun,
} from "lucide-react";
import { DashboardTab } from "./components/DashboardTab";
import { DailyLogTab } from "./components/DailyLogTab";
import { PhysiqueTab } from "./components/PhysiqueTab";
import { SettingsTab } from "./components/SettingsTab";
import { SyllabusTab } from "./components/SyllabusTab";
import { WorkoutTab } from "./components/WorkoutTab";
import { DEFAULT_SETTINGS, generateSampleLogs, WORKOUT_TEMPLATES } from "./data/seedData";
import {
  deletePhoto,
  exportFullBackup,
  importFullBackup,
  loadAllLogs,
  loadPhotos,
  loadSettings,
  loadSyllabus,
  loadWorkoutTemplates,
  replaceAllLogs,
  resetSyllabusDefaults,
  saveDailyLog,
  savePhoto,
  saveSettings,
  saveSyllabusTopic,
  saveWorkoutTemplates,
  type WorkoutTemplateMap,
} from "./db/storage";
import type {
  BackupPayload,
  DailyLog,
  PhysiquePhoto,
  SyllabusTopic,
  UserSettings,
} from "./types";

type TabId = "dashboard" | "daily" | "workout" | "syllabus" | "physique" | "settings";

const TABS: { id: TabId; shortLabel: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "dashboard", shortLabel: "Home", label: "Dashboard", icon: LayoutDashboard },
  { id: "daily", shortLabel: "Daily", label: "Daily Log", icon: CalendarCheck2 },
  { id: "workout", shortLabel: "Workout", label: "Workout", icon: Dumbbell },
  { id: "syllabus", shortLabel: "Study", label: "Syllabus", icon: BookOpen },
  { id: "physique", shortLabel: "Body", label: "Physique", icon: Camera },
  { id: "settings", shortLabel: "Backup", label: "Budget & Backup", icon: Settings },
];

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState("");
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [syllabus, setSyllabus] = useState<SyllabusTopic[]>([]);
  const [photos, setPhotos] = useState<PhysiquePhoto[]>([]);
  const [templates, setTemplates] = useState<WorkoutTemplateMap>(WORKOUT_TEMPLATES);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(""), 3200);
  };

  useEffect(() => {
    async function init() {
      const [loadedSettings, loadedLogs, loadedSyllabus, loadedPhotos, loadedTemplates] =
        await Promise.all([
          loadSettings(),
          loadAllLogs(),
          loadSyllabus(),
          loadPhotos(),
          loadWorkoutTemplates(),
        ]);
      setSettings(loadedSettings);
      setLogs(loadedLogs);
      setSyllabus(loadedSyllabus);
      setPhotos(loadedPhotos);
      setTemplates(loadedTemplates);
      setLoading(false);
    }
    void init();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === "system") {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", settings.theme);
    }
  }, [settings.theme]);

  const handleToggleTheme = async () => {
    const nextTheme: UserSettings["theme"] =
      settings.theme === "dark" ? "light" : "dark";
    const next = { ...settings, theme: nextTheme };
    setSettings(next);
    await saveSettings(next);
  };

  const handleSaveLog = async (log: DailyLog) => {
    await saveDailyLog(log);
    setLogs(await loadAllLogs());
    notify(`Saved log for ${log.date}`);
  };

  const handleUpdateTopic = async (topic: SyllabusTopic) => {
    await saveSyllabusTopic(topic);
    setSyllabus((prev) => prev.map((t) => (t.id === topic.id ? topic : t)));
  };

  const handleAddPhoto = async (photo: PhysiquePhoto) => {
    await savePhoto(photo);
    setPhotos(await loadPhotos());
    notify(`Saved ${photo.pose} photo (${photo.sizeKb} KB)`);
  };

  const handleDeletePhoto = async (id: string) => {
    await deletePhoto(id);
    setPhotos(await loadPhotos());
    notify("Photo deleted");
  };

  const handleSaveTemplates = async (next: WorkoutTemplateMap) => {
    await saveWorkoutTemplates(next);
    setTemplates(next);
    notify("Workout exercises updated");
  };

  const handleSaveSettings = async (next: UserSettings) => {
    await saveSettings(next);
    setSettings(next);
    notify("Targets & theme saved");
  };

  const handleExportBackup = async () => {
    const payload = await exportFullBackup();
    const json = JSON.stringify(payload, null, 2);
    const fileName = `piyush-life-tracker-${new Date().toISOString().slice(0, 10)}.json`;
    const file = new File([json], fileName, { type: "application/json" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Piyush 2027 Backup" });
        notify("Backup shared");
        return;
      } catch {
        // User canceled share or unsupported in WebView; fall back to download
      }
    }
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    notify("Backup exported");
  };

  const handleImportBackup = async (payload: BackupPayload) => {
    await importFullBackup(payload);
    const [loadedSettings, loadedLogs, loadedSyllabus, loadedPhotos, loadedTemplates] =
      await Promise.all([
        loadSettings(),
        loadAllLogs(),
        loadSyllabus(),
        loadPhotos(),
        loadWorkoutTemplates(),
      ]);
    setSettings(loadedSettings);
    setLogs(loadedLogs);
    setSyllabus(loadedSyllabus);
    setPhotos(loadedPhotos);
    setTemplates(loadedTemplates);
    notify("Backup restored");
  };

  const handleLoadSampleData = async () => {
    const sample = generateSampleLogs();
    await replaceAllLogs(sample);
    setLogs(await loadAllLogs());
    notify("Loaded 14-day sample data");
  };

  const handleClearLogs = async () => {
    await replaceAllLogs([]);
    setLogs([]);
    notify("Cleared daily logs");
  };

  const handleResetSyllabus = async () => {
    setSyllabus(await resetSyllabusDefaults());
    notify("Reset syllabus progress");
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="sticky top-0 z-20 app-surface border-t-0 border-x-0">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold leading-tight">
                Piyush 2027 Tracker
              </h1>
              <p className="text-xs text-muted-token">
                87 → 75 kg Cut · IBPS/SBI Clerk &amp; PO
              </p>
            </div>
          </div>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                    active
                      ? "bg-emerald-600 text-white"
                      : "text-muted-token hover:app-muted"
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label="Toggle light or dark theme"
            className="p-2 rounded-xl app-muted hover:opacity-80 shrink-0"
          >
            {settings.theme === "light" ? (
              <Moon className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Sun className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <div
        aria-live="polite"
        className="max-w-6xl mx-auto w-full px-4 pt-3 min-h-6"
      >
        {statusMessage && (
          <div className="rounded-xl bg-emerald-600 text-white text-xs font-medium px-3.5 py-2 inline-block">
            {statusMessage}
          </div>
        )}
      </div>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 pb-24 md:pb-10 pt-2">
        {loading ? (
          <p className="text-sm text-muted-token py-12 text-center">
            Loading local IndexedDB workspace...
          </p>
        ) : (
          <>
            {activeTab === "dashboard" && (
              <DashboardTab
                logs={logs}
                syllabus={syllabus}
                settings={settings}
                onGoToTab={setActiveTab}
                onLoadSampleData={handleLoadSampleData}
              />
            )}
            {activeTab === "daily" && (
              <DailyLogTab
                logs={logs}
                settings={settings}
                templates={templates}
                onSaveLog={handleSaveLog}
                onOpenWorkoutTab={() => setActiveTab("workout")}
              />
            )}
            {activeTab === "workout" && (
              <WorkoutTab
                logs={logs}
                templates={templates}
                onSaveLog={handleSaveLog}
                onSaveTemplates={handleSaveTemplates}
              />
            )}
            {activeTab === "syllabus" && (
              <SyllabusTab
                syllabus={syllabus}
                onUpdateTopic={handleUpdateTopic}
              />
            )}
            {activeTab === "physique" && (
              <PhysiqueTab
                photos={photos}
                logs={logs}
                settings={settings}
                onAddPhoto={handleAddPhoto}
                onDeletePhoto={handleDeletePhoto}
              />
            )}
            {activeTab === "settings" && (
              <SettingsTab
                settings={settings}
                logs={logs}
                onSaveSettings={handleSaveSettings}
                onExportBackup={handleExportBackup}
                onImportBackup={handleImportBackup}
                onLoadSampleData={handleLoadSampleData}
                onClearLogs={handleClearLogs}
                onResetSyllabus={handleResetSyllabus}
              />
            )}
          </>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-20 app-surface border-b-0 border-x-0 grid grid-cols-6"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center py-2.5 text-[10px] font-medium ${
                active ? "text-emerald-400" : "text-muted-token"
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" aria-hidden="true" />
              {tab.shortLabel}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default App;
