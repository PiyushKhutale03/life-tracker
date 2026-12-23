import { WORKOUT_TEMPLATES } from "../data/seedData";
import type {
  BodyPart,
  DailyLog,
  DiagnosticItem,
  ExerciseTemplate,
  SetEntry,
  Subject,
  SyllabusTopic,
  UserSettings,
} from "../types";

export interface WeightPoint {
  date: string;
  label: string;
  weight: number;
  movingAvg: number;
  goal: number;
}

export interface StudyPoint {
  date: string;
  label: string;
  Quant: number;
  Reasoning: number;
  English: number;
  GA: number;
  Mocks: number;
  total: number;
}

export interface DietPoint {
  date: string;
  label: string;
  protein: number;
  proteinTarget: number;
  calories: number;
  calorieTarget: number;
  fibre: number;
}

export interface SubjectStats {
  subject: Subject;
  total: number;
  mastered: number;
  practiced: number;
  learning: number;
  completionPct: number;
  avgAccuracy: number;
  revisionCount: number;
}

function shortDate(dateStr: string): string {
  const parts = dateStr.split("-");
  return parts.length === 3 ? `${parts[2]}/${parts[1]}` : dateStr;
}

export function getCalorieTargetForDay(log: DailyLog, settings: UserSettings): number {
  if (log.dayType === "Gym A" || log.dayType === "Gym B" || log.dayType === "Gym C") {
    return settings.gymCalories;
  }
  if (log.dayType === "Easy Run") {
    return settings.runCalories;
  }
  return settings.restCalories;
}

export function buildWeightSeries(logs: DailyLog[], settings: UserSettings): WeightPoint[] {
  const withWeight = logs.filter((l) => typeof l.weightKg === "number" && l.weightKg > 0);
  return withWeight.map((entry, idx) => {
    const windowStart = Math.max(0, idx - 6);
    const slice = withWeight.slice(windowStart, idx + 1);
    const avg = slice.reduce((acc, cur) => acc + (cur.weightKg ?? 0), 0) / slice.length;
    return {
      date: entry.date,
      label: shortDate(entry.date),
      weight: Number((entry.weightKg ?? 0).toFixed(1)),
      movingAvg: Number(avg.toFixed(2)),
      goal: settings.goalWeightKg,
    };
  });
}

export function buildStudySeries(logs: DailyLog[]): StudyPoint[] {
  return logs.slice(-14).map((l) => {
    const total = Number((l.quantH + l.reasoningH + l.englishH + l.gaH + l.mocksH).toFixed(2));
    return {
      date: l.date,
      label: shortDate(l.date),
      Quant: l.quantH,
      Reasoning: l.reasoningH,
      English: l.englishH,
      GA: l.gaH,
      Mocks: l.mocksH,
      total,
    };
  });
}

export function buildDietSeries(logs: DailyLog[], settings: UserSettings): DietPoint[] {
  return logs.slice(-14).map((l) => ({
    date: l.date,
    label: shortDate(l.date),
    protein: Math.round(l.protein),
    proteinTarget: settings.proteinTargetG,
    calories: Math.round(l.calories),
    calorieTarget: getCalorieTargetForDay(l, settings),
    fibre: Math.round(l.fibre),
  }));
}

export function computeSubjectStats(syllabus: SyllabusTopic[]): SubjectStats[] {
  const subjects: Subject[] = ["Quant", "Reasoning", "English", "GA & Banking"];
  return subjects.map((subject) => {
    const items = syllabus.filter((t) => t.subject === subject);
    const total = items.length;
    const mastered = items.filter((t) => t.status === "Mastered").length;
    const practiced = items.filter((t) => t.status === "Practiced").length;
    const learning = items.filter((t) => t.status === "Learning").length;
    const weighted = mastered * 1 + practiced * 0.65 + learning * 0.25;
    const completionPct = total > 0 ? Math.round((weighted / total) * 100) : 0;
    const tested = items.filter((t) => t.accuracyPct > 0);
    const avgAccuracy =
      tested.length > 0
        ? Math.round(tested.reduce((s, t) => s + t.accuracyPct, 0) / tested.length)
        : 0;
    const revisionCount = items.filter((t) => t.needsRevision).length;
    return {
      subject,
      total,
      mastered,
      practiced,
      learning,
      completionPct,
      avgAccuracy,
      revisionCount,
    };
  });
}

export function computeDiagnostics(
  logs: DailyLog[],
  syllabus: SyllabusTopic[],
  settings: UserSettings
): DiagnosticItem[] {
  const items: DiagnosticItem[] = [];
  const last7 = logs.slice(-7);

  if (last7.length === 0) {
    items.push({
      id: "empty-logs",
      severity: "warn",
      area: "Study",
      title: "No daily logs recorded yet",
      detail:
        "Log today's diet, workout, and banking study in Daily Log (or load the 14-day preview in Settings to inspect charts).",
    });
  } else {
    const weekStudy = last7.reduce(
      (s, l) => s + l.quantH + l.reasoningH + l.englishH + l.gaH + l.mocksH,
      0
    );
    if (weekStudy < settings.weeklyStudyTargetH * 0.75) {
      items.push({
        id: "study-low",
        severity: "critical",
        area: "Study",
        title: `Weekly study hours low (${weekStudy.toFixed(1)}h vs ${settings.weeklyStudyTargetH}h goal)`,
        detail: "Protect a daily 5–6 hr phone-free block before evening workouts so Quant & Puzzles don't slip.",
      });
    } else {
      items.push({
        id: "study-ok",
        severity: "good",
        area: "Study",
        title: `Strong study consistency (${weekStudy.toFixed(1)}h in last ${last7.length} logs)`,
        detail: "Keep 70% of your study time on active solving + timed sets rather than passive video watching.",
      });
    }

    const quantSum = last7.reduce((s, l) => s + l.quantH, 0);
    const reasonSum = last7.reduce((s, l) => s + l.reasoningH, 0);
    const engSum = last7.reduce((s, l) => s + l.englishH, 0);
    const minSub = [
      { name: "Quant", h: quantSum },
      { name: "Reasoning", h: reasonSum },
      { name: "English", h: engSum },
    ].sort((a, b) => a.h - b.h)[0];

    if (minSub.h < 4) {
      items.push({
        id: "subject-imbalance",
        severity: "warn",
        area: "Study",
        title: `${minSub.name} is lagging (${minSub.h.toFixed(1)}h in last 7 days)`,
        detail: `Schedule at least 1–1.5h daily for ${minSub.name} so Prelims sectional cutoffs stay safe.`,
      });
    }

    const loggedDiet = last7.filter((l) => l.calories > 0 || l.protein > 0);
    if (loggedDiet.length > 0) {
      const avgProtein =
        loggedDiet.reduce((s, l) => s + l.protein, 0) / loggedDiet.length;
      const lowProteinDays = loggedDiet.filter(
        (l) => l.protein < settings.proteinFloorG
      ).length;
      if (avgProtein < settings.proteinFloorG || lowProteinDays >= 3) {
        items.push({
          id: "protein-low",
          severity: "critical",
          area: "Diet",
          title: `Protein lagging (${Math.round(avgProtein)}g avg vs ${settings.proteinFloorG}g floor)`,
          detail:
            "On veg/Monday fast days, lean on 50g dry soya chunks (+26g) + 200g curd (+8g) + 1 scoop whey (+24g).",
        });
      } else {
        items.push({
          id: "protein-ok",
          severity: "good",
          area: "Diet",
          title: `Protein on point (${Math.round(avgProtein)}g avg)`,
          detail: "Great muscle retention support while staying in a calorie deficit.",
        });
      }

      const avgFibre = loggedDiet.reduce((s, l) => s + l.fibre, 0) / loggedDiet.length;
      if (avgFibre < 25) {
        items.push({
          id: "fibre-low",
          severity: "warn",
          area: "Diet",
          title: `Fibre below target (${Math.round(avgFibre)}g avg vs ${settings.fibreTargetG}g)`,
          detail: "Add 30g roasted chana (+5g fibre) + a cucumber/tomato/carrot salad bowl daily.",
        });
      }
    }

    const avgSteps = last7.reduce((s, l) => s + l.steps, 0) / last7.length;
    if (avgSteps > 0 && avgSteps < settings.stepsTarget - 1000) {
      items.push({
        id: "steps-low",
        severity: "warn",
        area: "Workout",
        title: `Steps averaging ${Math.round(avgSteps).toLocaleString()} vs ${settings.stepsTarget.toLocaleString()} target`,
        detail: "Add a 15-minute post-dinner walk on rest/study days to keep NEAT high.",
      });
    }

    const missedWorkouts = last7.filter(
      (l) => l.dayType !== "Rest" && !l.workoutDone
    ).length;
    if (missedWorkouts >= 2) {
      items.push({
        id: "workout-missed",
        severity: "warn",
        area: "Workout",
        title: `${missedWorkouts} planned workout/run days marked incomplete`,
        detail: "If evening gym traffic blocks you, shift Wed/Fri lifting to morning or off-peak afternoon.",
      });
    }
  }

  const weightSeries = buildWeightSeries(logs, settings);
  if (weightSeries.length >= 10) {
    const firstAvg = weightSeries[6].movingAvg;
    const latestAvg = weightSeries[weightSeries.length - 1].movingAvg;
    const daysSpan = Math.max(
      7,
      (new Date(weightSeries[weightSeries.length - 1].date).getTime() -
        new Date(weightSeries[6].date).getTime()) /
        (1000 * 60 * 60 * 24)
    );
    const ratePerWeek = ((firstAvg - latestAvg) / daysSpan) * 7;
    if (ratePerWeek < 0.25) {
      items.push({
        id: "cut-stalled",
        severity: "warn",
        area: "Physique",
        title: `Fat loss slow (${ratePerWeek.toFixed(2)} kg/wk vs 0.4–0.6 target)`,
        detail: "Check hidden calories (full-cream milk, cooking oil >2 tsp) or bump daily steps by +1.5k.",
      });
    } else if (ratePerWeek > 0.9) {
      items.push({
        id: "cut-fast",
        severity: "warn",
        area: "Physique",
        title: `Losing too fast (${ratePerWeek.toFixed(2)} kg/wk)`,
        detail: "Add +150–200 kcal carbs around workouts to protect strength, pull-ups, and study focus.",
      });
    } else {
      items.push({
        id: "cut-sweetspot",
        severity: "good",
        area: "Physique",
        title: `Cut pace dialed in (${ratePerWeek.toFixed(2)} kg/wk)`,
        detail: "Right in the 0.4–0.6 kg/week sweet spot toward 75–76 kg.",
      });
    }
  }

  const weakTopics = syllabus.filter(
    (t) => t.needsRevision || (t.accuracyPct > 0 && t.accuracyPct < 65)
  );
  if (weakTopics.length > 0) {
    items.push({
      id: "syllabus-weak",
      severity: "warn",
      area: "Syllabus",
      title: `${weakTopics.length} syllabus topic${weakTopics.length > 1 ? "s" : ""} flagged for revision / <65% accuracy`,
      detail: weakTopics
        .slice(0, 3)
        .map((t) => `${t.subject}: ${t.topic}`)
        .join(" · "),
    });
  }

  return items;
}

export function estimate1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

export function parseTopRep(repRange: string): number {
  const nums = repRange.match(/\d+/g)?.map(Number) ?? [];
  return nums.length > 0 ? Math.max(...nums) : 10;
}

export function checkOverloadReady(sets: SetEntry[], repRange: string): boolean {
  const completed = sets.filter((s) => s.reps > 0);
  if (completed.length === 0) return false;
  const topRep = parseTopRep(repRange);
  return completed.every((s) => s.reps >= topRep);
}

function resolveBodyPart(
  exId: string,
  explicit: BodyPart | undefined,
  templates: Record<"Gym A" | "Gym B" | "Gym C", ExerciseTemplate[]>
): BodyPart {
  if (explicit) return explicit;
  for (const day of ["Gym A", "Gym B", "Gym C"] as const) {
    const found = templates[day].find((t) => t.id === exId) ?? WORKOUT_TEMPLATES[day].find((t) => t.id === exId);
    if (found) return found.bodyPart;
  }
  return "Shoulders";
}

export interface BodyPartGrowthPoint {
  date: string;
  label: string;
  volumeKg: number;
  bestEst1RM: number;
  setsCompleted: number;
}

export interface BodyPartSummary {
  bodyPart: BodyPart;
  weeklySets: number;
  weeklyVolumeKg: number;
  latestEst1RM: number;
  delta1RM: number;
}

const BODY_PARTS: BodyPart[] = ["Shoulders", "Back", "Chest", "Arms", "Legs"];

export function buildBodyPartWeeklySummary(
  logs: DailyLog[],
  templates: Record<"Gym A" | "Gym B" | "Gym C", ExerciseTemplate[]>
): BodyPartSummary[] {
  const last7 = logs.slice(-7);
  return BODY_PARTS.map((bp) => {
    let weeklySets = 0;
    let weeklyVolumeKg = 0;

    for (const log of last7) {
      for (const ex of log.exercises) {
        if (resolveBodyPart(ex.id, ex.bodyPart, templates) === bp) {
          for (const s of ex.sets) {
            if (s.reps > 0) {
              weeklySets += 1;
              weeklyVolumeKg += Math.round(s.weightKg * s.reps);
            }
          }
        }
      }
    }

    const series = buildBodyPartSeries(logs, bp, templates);
    const first = series[0]?.bestEst1RM ?? 0;
    const latest = series[series.length - 1]?.bestEst1RM ?? 0;

    return {
      bodyPart: bp,
      weeklySets,
      weeklyVolumeKg,
      latestEst1RM: latest,
      delta1RM: Math.round((latest - first) * 10) / 10,
    };
  });
}

export function buildBodyPartSeries(
  logs: DailyLog[],
  bodyPart: BodyPart,
  templates: Record<"Gym A" | "Gym B" | "Gym C", ExerciseTemplate[]>
): BodyPartGrowthPoint[] {
  const points: BodyPartGrowthPoint[] = [];
  for (const log of logs) {
    let volumeKg = 0;
    let bestEst1RM = 0;
    let setsCompleted = 0;

    for (const ex of log.exercises) {
      if (resolveBodyPart(ex.id, ex.bodyPart, templates) === bodyPart) {
        for (const s of ex.sets) {
          if (s.reps > 0) {
            setsCompleted += 1;
            volumeKg += s.weightKg * s.reps;
            const est = estimate1RM(s.weightKg, s.reps);
            if (est > bestEst1RM) bestEst1RM = est;
          }
        }
      }
    }

    if (setsCompleted > 0) {
      points.push({
        date: log.date,
        label: shortDate(log.date),
        volumeKg: Math.round(volumeKg),
        bestEst1RM,
        setsCompleted,
      });
    }
  }
  return points;
}

export function buildExerciseSeries(
  logs: DailyLog[],
  exerciseId: string
): { date: string; label: string; topWeightKg: number; est1RM: number; volumeKg: number }[] {
  const points: { date: string; label: string; topWeightKg: number; est1RM: number; volumeKg: number }[] = [];
  for (const log of logs) {
    const ex = log.exercises.find((e) => e.id === exerciseId);
    if (!ex) continue;
    let topWeightKg = 0;
    let est1RM = 0;
    let volumeKg = 0;
    let anyReps = false;
    for (const s of ex.sets) {
      if (s.reps > 0) {
        anyReps = true;
        if (s.weightKg > topWeightKg) topWeightKg = s.weightKg;
        const est = estimate1RM(s.weightKg, s.reps);
        if (est > est1RM) est1RM = est;
        volumeKg += s.weightKg * s.reps;
      }
    }
    if (anyReps) {
      points.push({
        date: log.date,
        label: shortDate(log.date),
        topWeightKg,
        est1RM,
        volumeKg: Math.round(volumeKg),
      });
    }
  }
  return points;
}
