import { PRESET_EXERCISES, PRESET_TEMPLATES } from './presets';
import type {
  AiTrainingProgram,
  BodyMeasurement,
  ExerciseItem,
  PersonalRecord,
  TrainingGoal,
  WorkoutLog,
  WorkoutTemplate,
} from '../types/training';

function daysAgoIso(daysAgo: number): string {
  const d = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function daysAheadIso(daysAhead: number): string {
  const d = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export interface DemoDataset {
  workouts: WorkoutLog[];
  templates: WorkoutTemplate[];
  exercises: ExerciseItem[];
  prs: PersonalRecord[];
  measurements: BodyMeasurement[];
  goals: TrainingGoal[];
  programs: AiTrainingProgram[];
}

export function buildDemoDataset(): DemoDataset {
  const exercises: ExerciseItem[] = PRESET_EXERCISES.map((ex) => ({
    id: ex.id,
    userId: 'demo',
    name: ex.name,
    muscleGroup: ex.muscleGroup,
    equipment: ex.equipment,
    cues: ex.cues,
    isCustom: false,
  }));

  const templates: WorkoutTemplate[] = PRESET_TEMPLATES.map((tpl) => ({
    id: tpl.id,
    userId: 'demo',
    name: tpl.name,
    splitType: tpl.splitType,
    description: tpl.description,
    source: 'preset',
    exercises: tpl.exercises,
  }));

  const workouts: WorkoutLog[] = [
    {
      id: 'demo_wk_1',
      userId: 'demo',
      date: daysAgoIso(1),
      title: 'Push — Chest & Shoulders (Sample)',
      templateName: 'Push — Chest, Shoulders & Triceps',
      isDeload: false,
      energyLevel: 8,
      sleepHours: 7.5,
      sleepQuality: 8,
      warmupItems: [
        { id: 'wu1', label: '5 min incline walk', completed: true },
        { id: 'wu2', label: 'Band pull-aparts & shoulder circles', completed: true },
      ],
      exercises: [
        {
          id: 'dex_1',
          exerciseName: 'Barbell Bench Press',
          muscleGroup: 'Chest',
          sets: [
            { id: 'ds_1', reps: 6, weightKg: 82.5, rpe: 8, restSeconds: 180, notes: 'Crisp bar speed' },
            { id: 'ds_2', reps: 6, weightKg: 85, rpe: 8.5, restSeconds: 180, notes: 'Paused final rep' },
            { id: 'ds_3', reps: 5, weightKg: 87.5, rpe: 9, restSeconds: 180, notes: 'Sample top set' },
          ],
        },
        {
          id: 'dex_2',
          exerciseName: 'Incline Dumbbell Press',
          muscleGroup: 'Chest',
          sets: [
            { id: 'ds_4', reps: 10, weightKg: 30, rpe: 8, restSeconds: 120, notes: '' },
            { id: 'ds_5', reps: 9, weightKg: 30, rpe: 8.5, restSeconds: 120, notes: '' },
          ],
        },
        {
          id: 'dex_3',
          exerciseName: 'Standing Overhead Press',
          muscleGroup: 'Shoulders',
          sets: [
            { id: 'ds_6', reps: 8, weightKg: 50, rpe: 8, restSeconds: 150, notes: '' },
            { id: 'ds_7', reps: 7, weightKg: 52.5, rpe: 8.5, restSeconds: 150, notes: '' },
          ],
        },
      ],
      totalVolumeKg: 2777.5,
      totalSets: 7,
    },
    {
      id: 'demo_wk_2',
      userId: 'demo',
      date: daysAgoIso(3),
      title: 'Pull — Posterior Chain & Lats (Sample)',
      templateName: 'Pull — Posterior Chain & Lats',
      isDeload: false,
      energyLevel: 7,
      sleepHours: 7,
      sleepQuality: 7,
      warmupItems: [
        { id: 'wu3', label: '5 min rower', completed: true },
        { id: 'wu4', label: 'Dead hangs & scapular pulls', completed: true },
      ],
      exercises: [
        {
          id: 'dex_4',
          exerciseName: 'Weighted Pull-Up',
          muscleGroup: 'Back',
          sets: [
            { id: 'ds_8', reps: 8, weightKg: 15, rpe: 8, restSeconds: 150, notes: 'Chest to bar' },
            { id: 'ds_9', reps: 7, weightKg: 17.5, rpe: 8.5, restSeconds: 150, notes: '' },
          ],
        },
        {
          id: 'dex_5',
          exerciseName: 'Bent-Over Barbell Row',
          muscleGroup: 'Back',
          sets: [
            { id: 'ds_10', reps: 8, weightKg: 75, rpe: 8, restSeconds: 150, notes: '' },
            { id: 'ds_11', reps: 8, weightKg: 77.5, rpe: 8.5, restSeconds: 150, notes: '' },
          ],
        },
        {
          id: 'dex_6',
          exerciseName: 'EZ-Bar Bicep Curl',
          muscleGroup: 'Arms',
          sets: [
            { id: 'ds_12', reps: 10, weightKg: 32.5, rpe: 8, restSeconds: 90, notes: '' },
            { id: 'ds_13', reps: 10, weightKg: 32.5, rpe: 8.5, restSeconds: 90, notes: '' },
          ],
        },
      ],
      totalVolumeKg: 2112.5,
      totalSets: 6,
    },
    {
      id: 'demo_wk_3',
      userId: 'demo',
      date: daysAgoIso(6),
      title: 'Legs — Squat Foundation (Sample)',
      templateName: 'Legs — Squat & Hinge Foundation',
      isDeload: false,
      energyLevel: 9,
      sleepHours: 8,
      sleepQuality: 9,
      warmupItems: [
        { id: 'wu5', label: 'Hip & ankle mobility flow', completed: true },
      ],
      exercises: [
        {
          id: 'dex_7',
          exerciseName: 'Barbell Back Squat',
          muscleGroup: 'Legs',
          sets: [
            { id: 'ds_14', reps: 5, weightKg: 115, rpe: 8, restSeconds: 180, notes: '' },
            { id: 'ds_15', reps: 5, weightKg: 120, rpe: 8.5, restSeconds: 180, notes: 'Deep reps' },
            { id: 'ds_16', reps: 5, weightKg: 122.5, rpe: 9, restSeconds: 180, notes: '' },
          ],
        },
        {
          id: 'dex_8',
          exerciseName: 'Romanian Deadlift',
          muscleGroup: 'Legs',
          sets: [
            { id: 'ds_17', reps: 8, weightKg: 90, rpe: 8, restSeconds: 150, notes: '' },
            { id: 'ds_18', reps: 8, weightKg: 95, rpe: 8.5, restSeconds: 150, notes: '' },
          ],
        },
      ],
      totalVolumeKg: 3267.5,
      totalSets: 5,
    },
  ];

  const prs: PersonalRecord[] = [
    {
      id: 'barbell_back_squat',
      userId: 'demo',
      exerciseName: 'Barbell Back Squat',
      muscleGroup: 'Legs',
      bestWeightKg: 122.5,
      bestWeightReps: 5,
      bestEstimated1RMKg: 142.9,
      bestSetVolumeKg: 612.5,
      achievedAt: daysAgoIso(6),
      workoutId: 'demo_wk_3',
    },
    {
      id: 'barbell_bench_press',
      userId: 'demo',
      exerciseName: 'Barbell Bench Press',
      muscleGroup: 'Chest',
      bestWeightKg: 87.5,
      bestWeightReps: 5,
      bestEstimated1RMKg: 102.1,
      bestSetVolumeKg: 510,
      achievedAt: daysAgoIso(1),
      workoutId: 'demo_wk_1',
    },
    {
      id: 'romanian_deadlift',
      userId: 'demo',
      exerciseName: 'Romanian Deadlift',
      muscleGroup: 'Legs',
      bestWeightKg: 95,
      bestWeightReps: 8,
      bestEstimated1RMKg: 120.3,
      bestSetVolumeKg: 760,
      achievedAt: daysAgoIso(6),
      workoutId: 'demo_wk_3',
    },
  ];

  const measurements: BodyMeasurement[] = [
    {
      id: 'demo_m1',
      userId: 'demo',
      date: daysAgoIso(1),
      bodyweightKg: 78.4,
      bodyFatPct: 14.2,
      waistCm: 80.5,
      chestCm: 103.0,
      notes: 'Sample morning check-in',
    },
    {
      id: 'demo_m2',
      userId: 'demo',
      date: daysAgoIso(10),
      bodyweightKg: 78.9,
      bodyFatPct: 14.6,
      waistCm: 81.2,
      chestCm: 102.6,
    },
  ];

  const goals: TrainingGoal[] = [
    {
      id: 'demo_g1',
      userId: 'demo',
      title: 'Barbell Bench Press — 100 kg',
      exerciseName: 'Barbell Bench Press',
      metricType: 'weight',
      targetValue: 100,
      startValue: 82.5,
      targetDate: daysAheadIso(60),
      status: 'active',
    },
    {
      id: 'demo_g2',
      userId: 'demo',
      title: 'Back Squat e1RM — 150 kg',
      exerciseName: 'Barbell Back Squat',
      metricType: 'e1rm',
      targetValue: 150,
      startValue: 135,
      targetDate: daysAheadIso(75),
      status: 'active',
    },
  ];

  return {
    workouts,
    templates,
    exercises,
    prs,
    measurements,
    goals,
    programs: [],
  };
}
