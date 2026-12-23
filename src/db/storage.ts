import { DEFAULT_SETTINGS, INITIAL_SYLLABUS, WORKOUT_TEMPLATES } from "../data/seedData";
import type {
  BackupPayload,
  DailyLog,
  ExerciseTemplate,
  PhysiquePhoto,
  SyllabusTopic,
  UserSettings,
} from "../types";

const DB_NAME = "piyush-life-tracker-db";
const DB_VERSION = 1;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("dailyLogs")) {
        db.createObjectStore("dailyLogs", { keyPath: "date" });
      }
      if (!db.objectStoreNames.contains("syllabus")) {
        db.createObjectStore("syllabus", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("photos")) {
        db.createObjectStore("photos", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("meta")) {
        db.createObjectStore("meta", { keyPath: "key" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getAllFromStore<T>(storeName: string): Promise<T[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const req = tx.objectStore(storeName).getAll();
    req.onsuccess = () => resolve(req.result as T[]);
    req.onerror = () => reject(req.error);
  });
}

async function putInStore<T>(storeName: string, item: T): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    tx.objectStore(storeName).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function putManyInStore<T>(storeName: string, items: T[]): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    for (const item of items) {
      store.put(item);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function deleteFromStore(storeName: string, key: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    tx.objectStore(storeName).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function clearStore(storeName: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    tx.objectStore(storeName).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadSettings(): Promise<UserSettings> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("meta", "readonly");
    const req = tx.objectStore("meta").get("settings");
    req.onsuccess = () => {
      const row = req.result as { key: string; value: UserSettings } | undefined;
      resolve(row ? { ...DEFAULT_SETTINGS, ...row.value } : DEFAULT_SETTINGS);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  await putInStore("meta", { key: "settings", value: settings });
}

export type WorkoutTemplateMap = Record<"Gym A" | "Gym B" | "Gym C", ExerciseTemplate[]>;

export async function loadWorkoutTemplates(): Promise<WorkoutTemplateMap> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("meta", "readonly");
    const req = tx.objectStore("meta").get("workoutTemplates");
    req.onsuccess = () => {
      const row = req.result as { key: string; value: WorkoutTemplateMap } | undefined;
      resolve(row ? row.value : WORKOUT_TEMPLATES);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveWorkoutTemplates(templates: WorkoutTemplateMap): Promise<void> {
  await putInStore("meta", { key: "workoutTemplates", value: templates });
}

export async function loadAllLogs(): Promise<DailyLog[]> {
  const rows = await getAllFromStore<DailyLog>("dailyLogs");
  return rows.sort((a, b) => a.date.localeCompare(b.date));
}

export async function saveDailyLog(log: DailyLog): Promise<void> {
  await putInStore("dailyLogs", log);
}

export async function replaceAllLogs(logs: DailyLog[]): Promise<void> {
  await clearStore("dailyLogs");
  if (logs.length > 0) {
    await putManyInStore("dailyLogs", logs);
  }
}

export async function loadSyllabus(): Promise<SyllabusTopic[]> {
  const existing = await getAllFromStore<SyllabusTopic>("syllabus");
  if (existing.length === 0) {
    await putManyInStore("syllabus", INITIAL_SYLLABUS);
    return INITIAL_SYLLABUS;
  }
  const orderMap = new Map(INITIAL_SYLLABUS.map((t, idx) => [t.id, idx]));
  return existing.sort(
    (a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999)
  );
}

export async function saveSyllabusTopic(topic: SyllabusTopic): Promise<void> {
  await putInStore("syllabus", topic);
}

export async function resetSyllabusDefaults(): Promise<SyllabusTopic[]> {
  await clearStore("syllabus");
  await putManyInStore("syllabus", INITIAL_SYLLABUS);
  return INITIAL_SYLLABUS;
}

export async function loadPhotos(): Promise<PhysiquePhoto[]> {
  const rows = await getAllFromStore<PhysiquePhoto>("photos");
  return rows.sort((a, b) => b.date.localeCompare(a.date));
}

export async function savePhoto(photo: PhysiquePhoto): Promise<void> {
  await putInStore("photos", photo);
}

export async function deletePhoto(id: string): Promise<void> {
  await deleteFromStore("photos", id);
}

export async function exportFullBackup(): Promise<BackupPayload> {
  const [settings, dailyLogs, syllabus, photos, workoutTemplates] = await Promise.all([
    loadSettings(),
    loadAllLogs(),
    loadSyllabus(),
    loadPhotos(),
    loadWorkoutTemplates(),
  ]);
  return {
    version: 2,
    exportedAt: new Date().toISOString(),
    settings,
    dailyLogs,
    syllabus,
    photos,
    workoutTemplates,
  };
}

export async function importFullBackup(payload: BackupPayload): Promise<void> {
  if (!payload || !Array.isArray(payload.dailyLogs) || !Array.isArray(payload.syllabus)) {
    throw new Error("Invalid backup JSON format.");
  }
  await Promise.all([
    clearStore("dailyLogs"),
    clearStore("syllabus"),
    clearStore("photos"),
  ]);
  await saveSettings({ ...DEFAULT_SETTINGS, ...(payload.settings ?? {}) });
  if (payload.workoutTemplates) {
    await saveWorkoutTemplates(payload.workoutTemplates);
  }
  if (payload.dailyLogs.length > 0) {
    await putManyInStore("dailyLogs", payload.dailyLogs);
  }
  if (payload.syllabus.length > 0) {
    await putManyInStore("syllabus", payload.syllabus);
  }
  if (Array.isArray(payload.photos) && payload.photos.length > 0) {
    await putManyInStore("photos", payload.photos);
  }
}

export async function compressImageToDataUrl(
  file: File,
  maxDimension = 1080,
  quality = 0.78
): Promise<{ dataUrl: string; sizeKb: number }> {
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not read image file."));
      el.src = bitmapUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D unavailable.");
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    const sizeKb = Math.round((dataUrl.length * 3) / 4 / 1024);
    return { dataUrl, sizeKb };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}
