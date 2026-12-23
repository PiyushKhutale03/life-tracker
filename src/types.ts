export type DayType = "Gym A" | "Gym B" | "Gym C" | "Easy Run" | "Rest";

export type BodyPart = "Shoulders" | "Back" | "Chest" | "Arms" | "Legs";

export type Subject = "Quant" | "Reasoning" | "English" | "GA & Banking";

export type TopicStatus = "Not Started" | "Learning" | "Practiced" | "Mastered";

export type PhotoPose = "Front" | "Side" | "Back";

export interface SetEntry {
  weightKg: number;
  reps: number;
}

export interface ExerciseTemplate {
  id: string;
  name: string;
  bodyPart: BodyPart;
  targetSets: number;
  repRange: string;
  restNote: string;
  isCustom?: boolean;
}

export interface ExerciseLog {
  id: string;
  name: string;
  bodyPart?: BodyPart;
  sets: SetEntry[];
}

export interface DietPreset {
  id: string;
  label: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fibre: number;
  costInr: number;
  vegFriendly: boolean;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  dayType: DayType;
  isVegDay: boolean;
  isMondayFast: boolean;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fibre: number;
  waterL: number;
  steps: number;
  foodSpendInr: number;
  presetCounts: Record<string, number>;
  workoutDone: boolean;
  cycleWeek?: 1 | 2 | 3 | 4;
  isDeload?: boolean;
  exercises: ExerciseLog[];
  runMinutes: number;
  runKm: number;
  quantH: number;
  reasoningH: number;
  englishH: number;
  gaH: number;
  mocksH: number;
  mockScore: string;
  mockAccuracy: number | null;
  weightKg: number | null;
  waistCm: number | null;
  notes: string;
  updatedAt: string;
}

export interface SyllabusTopic {
  id: string;
  subject: Subject;
  topic: string;
  priority: "High" | "Medium";
  status: TopicStatus;
  accuracyPct: number;
  confidence: 1 | 2 | 3 | 4 | 5;
  needsRevision: boolean;
  lastRevised: string;
  notes: string;
}

export interface PhysiquePhoto {
  id: string;
  date: string;
  pose: PhotoPose;
  weightKg: number | null;
  waistCm: number | null;
  dataUrl: string;
  sizeKb: number;
  note: string;
}

export interface UserSettings {
  startWeightKg: number;
  goalWeightKg: number;
  gymCalories: number;
  runCalories: number;
  restCalories: number;
  proteinTargetG: number;
  proteinFloorG: number;
  fibreTargetG: number;
  stepsTarget: number;
  weeklyStudyTargetH: number;
  messMonthlyInr: number;
  theme: "dark" | "light" | "system";
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  settings: UserSettings;
  dailyLogs: DailyLog[];
  syllabus: SyllabusTopic[];
  photos: PhysiquePhoto[];
  workoutTemplates?: Record<"Gym A" | "Gym B" | "Gym C", ExerciseTemplate[]>;
}

export interface DiagnosticItem {
  id: string;
  severity: "critical" | "warn" | "good";
  area: "Study" | "Syllabus" | "Diet" | "Workout" | "Physique";
  title: string;
  detail: string;
}
