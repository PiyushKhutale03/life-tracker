import type {
  DailyLog,
  DayType,
  DietPreset,
  ExerciseTemplate,
  SyllabusTopic,
  UserSettings,
} from "../types";

export const DEFAULT_SETTINGS: UserSettings = {
  startWeightKg: 87,
  goalWeightKg: 75,
  gymCalories: 2300,
  runCalories: 2200,
  restCalories: 2050,
  proteinTargetG: 135,
  proteinFloorG: 120,
  fibreTargetG: 30,
  stepsTarget: 8500,
  weeklyStudyTargetH: 35,
  messMonthlyInr: 1300,
  theme: "dark",
};

export const DAY_SCHEDULE_HINT: Record<number, DayType> = {
  0: "Rest",
  1: "Gym A",
  2: "Easy Run",
  3: "Gym B",
  4: "Rest",
  5: "Gym C",
  6: "Easy Run",
};

export const WORKOUT_TEMPLATES: Record<"Gym A" | "Gym B" | "Gym C", ExerciseTemplate[]> = {
  "Gym A": [
    { id: "zercher-squat", name: "Zercher Squat (Parallel, Pad Elbows)", bodyPart: "Legs", targetSets: 3, repRange: "6-8", restNote: "2-3m" },
    { id: "incline-db-press", name: "Incline Dumbbell Press", bodyPart: "Chest", targetSets: 3, repRange: "8-10", restNote: "2m" },
    { id: "lat-pulldown", name: "Lat Pulldown", bodyPart: "Back", targetSets: 3, repRange: "8-12", restNote: "2m" },
    { id: "lateral-raise-a", name: "Lateral Raise", bodyPart: "Shoulders", targetSets: 4, repRange: "12-20", restNote: "60-90s" },
    { id: "cable-curl", name: "Cable Curl", bodyPart: "Arms", targetSets: 2, repRange: "10-12", restNote: "60-90s" },
    { id: "rope-pushdown", name: "Rope Triceps Pushdown", bodyPart: "Arms", targetSets: 2, repRange: "10-12", restNote: "60-90s" },
  ],
  "Gym B": [
    { id: "leg-curl", name: "Lying / Seated Leg Curl", bodyPart: "Legs", targetSets: 3, repRange: "10-12", restNote: "90s" },
    { id: "barbell-bench", name: "Barbell Bench Press", bodyPart: "Chest", targetSets: 3, repRange: "6-8", restNote: "2-3m" },
    { id: "cable-row", name: "Seated / Chest-Supported Row", bodyPart: "Back", targetSets: 3, repRange: "8-12", restNote: "2m" },
    { id: "adductor", name: "Adductor Machine", bodyPart: "Legs", targetSets: 2, repRange: "12-15", restNote: "60s" },
    { id: "face-pull", name: "Face Pull / Rear Delt Fly", bodyPart: "Shoulders", targetSets: 3, repRange: "15", restNote: "60s" },
    { id: "hammer-curl", name: "Hammer Curl", bodyPart: "Arms", targetSets: 2, repRange: "10-12", restNote: "60s" },
  ],
  "Gym C": [
    { id: "assisted-pullup", name: "Assisted Pull-Ups (20s Hang Warmup)", bodyPart: "Back", targetSets: 3, repRange: "5-8", restNote: "2-3m" },
    { id: "slow-negatives", name: "Slow Pull-Up Negatives (4-5s)", bodyPart: "Back", targetSets: 2, repRange: "3", restNote: "2m" },
    { id: "ohp", name: "Overhead Press", bodyPart: "Shoulders", targetSets: 3, repRange: "6-8", restNote: "2-3m" },
    { id: "leg-press", name: "Leg Press (Feet Low & Close)", bodyPart: "Legs", targetSets: 3, repRange: "10-12", restNote: "2m" },
    { id: "leg-extension", name: "Leg Extension", bodyPart: "Legs", targetSets: 2, repRange: "12-15", restNote: "60-90s" },
    { id: "cable-fly", name: "Cable Fly / Dips", bodyPart: "Chest", targetSets: 3, repRange: "10-15", restNote: "90s" },
    { id: "lateral-raise-c", name: "Lateral Raise", bodyPart: "Shoulders", targetSets: 3, repRange: "15-20", restNote: "60s" },
    { id: "oh-tricep", name: "Overhead Triceps Extension", bodyPart: "Arms", targetSets: 2, repRange: "10-12", restNote: "60s" },
  ],
};

export const FOOD_PRESETS: DietPreset[] = [
  { id: "egg", label: "1 Boiled Egg", calories: 78, protein: 6, carbs: 0.6, fat: 5.3, fibre: 0, costInr: 5.3, vegFriendly: false },
  { id: "chicken-250", label: "250g Chicken Breast", calories: 330, protein: 55, carbs: 0, fat: 7.5, fibre: 0, costInr: 65, vegFriendly: false },
  { id: "soya-50", label: "50g Dry Soya Chunks", calories: 172, protein: 26, carbs: 16, fat: 0.5, fibre: 6.5, costInr: 8, vegFriendly: true },
  { id: "milk-toned-250", label: "250ml Toned Milk", calories: 145, protein: 8, carbs: 12, fat: 7, fibre: 0, costInr: 14, vegFriendly: true },
  { id: "milk-gokul-250", label: "250ml Full Cream Milk", calories: 225, protein: 8, carbs: 12, fat: 16, fibre: 0, costInr: 20, vegFriendly: true },
  { id: "whey-1", label: "1 Scoop Whey", calories: 120, protein: 24, carbs: 3, fat: 1.5, fibre: 0, costInr: 60, vegFriendly: true },
  { id: "curd-200", label: "200g Curd (Dahi)", calories: 120, protein: 8, carbs: 9, fat: 6, fibre: 0, costInr: 18, vegFriendly: true },
  { id: "oats-banana", label: "50g Oats + Banana", calories: 295, protein: 8, carbs: 56, fat: 4, fibre: 7, costInr: 18, vegFriendly: true },
  { id: "mess-meal", label: "Mess (2 Roti+Rice+Dal)", calories: 620, protein: 18, carbs: 105, fat: 12, fibre: 8, costInr: 0, vegFriendly: true },
  { id: "chana-30", label: "30g Roasted Chana", calories: 110, protein: 6, carbs: 18, fat: 1.5, fibre: 5, costInr: 6, vegFriendly: true },
  { id: "salad-bowl", label: "Salad + Leafy Sabji", calories: 90, protein: 3, carbs: 15, fat: 2, fibre: 6, costInr: 12, vegFriendly: true },
];

export const INITIAL_SYLLABUS: SyllabusTopic[] = [
  // Quant (14)
  { id: "q-tables", subject: "Quant", topic: "Tables (12–31), Squares & Roots (1–31), Cubes (1–15)", priority: "High", status: "Learning", accuracyPct: 55, confidence: 2, needsRevision: true, lastRevised: "", notes: "Drill 20 mins daily out of order" },
  { id: "q-simp", subject: "Quant", topic: "Simplification & Approximation", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "q-series", subject: "Quant", topic: "Number Series (Missing & Wrong)", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "q-quad", subject: "Quant", topic: "Quadratic Equations (Inequalities)", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "q-pct", subject: "Quant", topic: "Percentage & Fraction Equivalents", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "q-ratio", subject: "Quant", topic: "Ratio, Proportion, Ages & Partnership", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "q-profit", subject: "Quant", topic: "Profit, Loss & Discount", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "q-sici", subject: "Quant", topic: "Simple & Compound Interest", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "q-work", subject: "Quant", topic: "Time & Work, Pipes & Cisterns", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "q-tsd", subject: "Quant", topic: "Time, Speed, Distance, Trains & Boats", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "q-mix", subject: "Quant", topic: "Mixture, Alligation & Averages", priority: "Medium", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "q-mens", subject: "Quant", topic: "Mensuration, Probability & P&C", priority: "Medium", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "q-di-pre", subject: "Quant", topic: "Prelims DI (Table, Bar, Line, Pie)", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "q-di-mains", subject: "Quant", topic: "Mains DI (Caselets, Missing DI, Q1/Q2, DS)", priority: "Medium", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },

  // Reasoning (10)
  { id: "r-ineq", subject: "Reasoning", topic: "Inequality (Direct & Coded)", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "Start in Week 1" },
  { id: "r-syll", subject: "Reasoning", topic: "Syllogism (Only, Only a few, Possibility)", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "Start in Week 1" },
  { id: "r-blood", subject: "Reasoning", topic: "Blood Relations & Direction Sense", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "r-coding", subject: "Reasoning", topic: "Coding-Decoding (Chinese & New Pattern)", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "r-alpha", subject: "Reasoning", topic: "Alpha-Numeric Series & Order/Ranking", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "r-puz-lin", subject: "Reasoning", topic: "Seating Arrangement (Linear, Circular, Square)", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "Practice 3-4 daily from Week 2" },
  { id: "r-puz-flr", subject: "Reasoning", topic: "Puzzles (Floor, Box, Day/Month, Comparison)", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "r-io", subject: "Reasoning", topic: "Machine Input-Output & Data Sufficiency", priority: "Medium", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "r-crit", subject: "Reasoning", topic: "Logical/Critical Reasoning (Mains)", priority: "Medium", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "r-comp", subject: "Reasoning", topic: "Computer Aptitude & Basics (Mains)", priority: "Medium", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },

  // English (7)
  { id: "e-gram", subject: "English", topic: "120 Rules of Grammar (Nimisha Bansal)", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "e-rc", subject: "English", topic: "Reading Comprehension & Daily Editorials", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "e-cloze", subject: "English", topic: "Cloze Test & Fillers", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "e-para", subject: "English", topic: "Para Jumbles (Sentence Rearrangement)", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "e-err", subject: "English", topic: "Error Spotting & Phrase Replacement", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "e-vocab", subject: "English", topic: "Vocab, Idioms & Connectors", priority: "Medium", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "e-desc", subject: "English", topic: "Descriptive Essay & Letter Writing (PO Mains)", priority: "Medium", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },

  // GA & Banking (5)
  { id: "g-rbi", subject: "GA & Banking", topic: "RBI Functions, Monetary Policy (Repo/CRR/SLR)", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "g-bank", subject: "GA & Banking", topic: "Types of Banks, NPAs, Basel Norms & SEBI/NABARD", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "g-ca", subject: "GA & Banking", topic: "Current Affairs (6-Month Rolling Notes)", priority: "High", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "Ramp up daily from March 2027" },
  { id: "g-budget", subject: "GA & Banking", topic: "Union Budget & Economic Survey", priority: "Medium", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
  { id: "g-static", subject: "GA & Banking", topic: "Static GK (Parks, Dams, Currencies, HQs)", priority: "Medium", status: "Not Started", accuracyPct: 0, confidence: 1, needsRevision: false, lastRevised: "", notes: "" },
];

function formatDateOffset(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

export function buildEmptyLog(
  dateStr: string,
  customTemplates?: Record<"Gym A" | "Gym B" | "Gym C", ExerciseTemplate[]>
): DailyLog {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dow = new Date(y, m - 1, d).getDay();
  const dayType = DAY_SCHEDULE_HINT[dow] ?? "Rest";
  const isVegDay = dow === 1 || dow === 4;
  const isMondayFast = dow === 1;
  const sourceTemplates = customTemplates ?? WORKOUT_TEMPLATES;
  const templates =
    dayType === "Gym A" || dayType === "Gym B" || dayType === "Gym C"
      ? sourceTemplates[dayType]
      : [];

  return {
    date: dateStr,
    dayType,
    isVegDay,
    isMondayFast,
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fibre: 0,
    waterL: 3,
    steps: 0,
    foodSpendInr: 0,
    presetCounts: {},
    workoutDone: false,
    cycleWeek: 1,
    isDeload: false,
    exercises: templates.map((t) => ({
      id: t.id,
      name: t.name,
      bodyPart: t.bodyPart,
      sets: Array.from({ length: t.targetSets }, () => ({ weightKg: 0, reps: 0 })),
    })),
    runMinutes: 0,
    runKm: 0,
    quantH: 0,
    reasoningH: 0,
    englishH: 0,
    gaH: 0,
    mocksH: 0,
    mockScore: "",
    mockAccuracy: null,
    weightKg: null,
    waistCm: null,
    notes: "",
    updatedAt: new Date().toISOString(),
  };
}

export function generateSampleLogs(): DailyLog[] {
  const logs: DailyLog[] = [];
  for (let ago = 13; ago >= 0; ago--) {
    const date = formatDateOffset(ago);
    const base = buildEmptyLog(date);
    const isGym = base.dayType.startsWith("Gym");
    const isRun = base.dayType === "Easy Run";
    const weight = Number((87.2 - (13 - ago) * 0.08 + (ago % 3 === 0 ? 0.15 : -0.1)).toFixed(1));

    const progressStep = Math.floor((13 - ago) / 4);
    logs.push({
      ...base,
      calories: base.isMondayFast ? 1960 : isGym ? 2280 : isRun ? 2180 : 2040,
      protein: base.isMondayFast ? 116 : base.isVegDay ? 124 : 138,
      carbs: isGym ? 275 : isRun ? 245 : 210,
      fat: base.isVegDay ? 62 : 66,
      fibre: ago % 4 === 0 ? 22 : 30,
      waterL: 3.2,
      steps: isRun ? 10500 : isGym ? 7800 : 9100,
      foodSpendInr: base.isVegDay ? 118 : 172,
      workoutDone: ago !== 4,
      cycleWeek: ago < 7 ? 2 : 1,
      isDeload: false,
      exercises: base.exercises.map((ex, idx) => ({
        ...ex,
        sets: ex.sets.map(() => ({
          weightKg: idx === 0 ? 37.5 + progressStep * 2.5 : 10 + idx * 2.5 + progressStep * 1.25,
          reps: 7 + (idx % 3) * 2 + (ago < 5 ? 1 : 0),
        })),
      })),
      runMinutes: isRun ? (base.date.endsWith("6") ? 42 : 34) : 0,
      runKm: isRun ? 5.1 : 0,
      quantH: ago % 2 === 0 ? 2.0 : 1.5,
      reasoningH: 1.5,
      englishH: 1.0,
      gaH: ago % 3 === 0 ? 0.75 : 0.5,
      mocksH: ago === 0 || ago === 7 ? 1.0 : 0,
      mockScore: ago === 0 ? "52/100" : ago === 7 ? "46/100" : "",
      mockAccuracy: ago === 0 ? 84 : ago === 7 ? 79 : null,
      weightKg: weight,
      waistCm: ago === 13 ? 96 : ago === 6 ? 95.3 : ago === 0 ? 94.8 : null,
      notes: base.isMondayFast ? "Broke fast at 4:45 PM with banana + whey; lifted at 5:45 PM" : "",
    });
  }
  return logs;
}
