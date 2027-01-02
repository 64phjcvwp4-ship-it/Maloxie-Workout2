import React, { useMemo, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  Dumbbell01Icon,
  SparklesIcon,
  Target01Icon,
} from '@hugeicons/core-free-icons';
import HoloMosaic from './HoloMosaic';
import { MaloxieButton } from './ui/MaloxieButton';
import { OfflineIndicator } from './ui/OfflineIndicator';
import { PRESET_TEMPLATES } from '../data/presets';
import { toKg, todayIsoDate } from '../utils/units';
import type { WeightUnit, WorkoutTemplate } from '../types/training';

const ONBOARDING_STORAGE_PREFIX = 'maloxie_onboarding_done_v1_';

export type TrainingFocusId =
  | 'strength'
  | 'hypertrophy'
  | 'recomp'
  | 'consistency';

export interface OnboardingState {
  completed: boolean;
  focus: TrainingFocusId;
  preferredSplitId: string;
  completedAt: number;
}

export function hasCompletedOnboarding(scopeKey: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(`${ONBOARDING_STORAGE_PREFIX}${scopeKey}`);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<OnboardingState>;
    return parsed.completed === true;
  } catch {
    return false;
  }
}

export function markOnboardingComplete(
  scopeKey: string,
  state: Omit<OnboardingState, 'completed' | 'completedAt'>
): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: OnboardingState = {
      completed: true,
      focus: state.focus,
      preferredSplitId: state.preferredSplitId,
      completedAt: Date.now(),
    };
    window.localStorage.setItem(
      `${ONBOARDING_STORAGE_PREFIX}${scopeKey}`,
      JSON.stringify(payload)
    );
  } catch {
    // Ignore storage quota issues
  }
}

interface FocusOption {
  id: TrainingFocusId;
  title: string;
  description: string;
  defaultExercise: string;
}

const FOCUS_OPTIONS: FocusOption[] = [
  {
    id: 'strength',
    title: 'Build Max Strength',
    description: 'Progressive overload on big compound lifts with e1RM tracking.',
    defaultExercise: 'Barbell Bench Press',
  },
  {
    id: 'hypertrophy',
    title: 'Muscle & Hypertrophy',
    description: 'Structured set volume across muscle groups with controlled reps.',
    defaultExercise: 'Barbell Back Squat',
  },
  {
    id: 'recomp',
    title: 'Lean Recomposition',
    description: 'Pair consistent lifting with bodyweight and waist trend tracking.',
    defaultExercise: 'Romanian Deadlift',
  },
  {
    id: 'consistency',
    title: 'Athletic Consistency',
    description: 'Simple, repeatable sessions with smart rest timers and reminders.',
    defaultExercise: 'Weighted Pull-Up',
  },
];

const STARTER_GOAL_LIFTS = [
  'Barbell Bench Press',
  'Barbell Back Squat',
  'Conventional Deadlift',
  'Standing Overhead Press',
  'Weighted Pull-Up',
];

function futureIsoDate(daysAhead: number): string {
  const date = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

interface CustomerOnboardingProps {
  planName?: string | null;
  unit: WeightUnit;
  templates: WorkoutTemplate[];
  onToggleUnit: (nextUnit: WeightUnit) => Promise<void>;
  onAddMeasurement: (payload: { date: string; bodyweightKg: number; notes?: string }) => Promise<void>;
  onSaveGoal: (payload: {
    title: string;
    exerciseName: string;
    metricType: 'weight' | 'e1rm' | 'volume' | 'bodyweight';
    targetValue: number;
    startValue: number;
    targetDate: string;
  }) => Promise<void>;
  onComplete: (options: {
    focus: TrainingFocusId;
    preferredSplitId: string;
    startTemplate?: WorkoutTemplate;
  }) => void;
  onSkip: () => void;
}

const TOTAL_STEPS = 4;

export const CustomerOnboarding: React.FC<CustomerOnboardingProps> = ({
  planName,
  unit,
  templates,
  onToggleUnit,
  onAddMeasurement,
  onSaveGoal,
  onComplete,
  onSkip,
}) => {
  const [step, setStep] = useState(0);
  const [selectedUnit, setSelectedUnit] = useState<WeightUnit>(unit);
  const [bodyweightInput, setBodyweightInput] = useState('');
  const [focus, setFocus] = useState<TrainingFocusId>('strength');
  const [goalExercise, setGoalExercise] = useState('Barbell Bench Press');
  const [goalTargetInput, setGoalTargetInput] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState(
    PRESET_TEMPLATES[0]?.id ?? 'tpl_push_strength'
  );
  const [saving, setSaving] = useState(false);

  const starterTemplates = useMemo<WorkoutTemplate[]>(() => {
    const presetIds = new Set(PRESET_TEMPLATES.map((p) => p.id));
    const fromWorkspace = templates.filter((t) => presetIds.has(t.id));
    if (fromWorkspace.length >= 3) return fromWorkspace;
    return PRESET_TEMPLATES.map((p) => ({
      id: p.id,
      userId: 'guest',
      name: p.name,
      splitType: p.splitType,
      description: p.description,
      source: 'preset',
      exercises: p.exercises,
    }));
  }, [templates]);

  const selectedTemplate = useMemo(
    () => starterTemplates.find((tpl) => tpl.id === selectedTemplateId) ?? starterTemplates[0],
    [selectedTemplateId, starterTemplates]
  );

  const handleUnitPick = (nextUnit: WeightUnit) => {
    setSelectedUnit(nextUnit);
    void onToggleUnit(nextUnit);
  };

  const handleFocusPick = (option: FocusOption) => {
    setFocus(option.id);
    setGoalExercise(option.defaultExercise);
  };

  const handleFinish = async (launchWorkout: boolean) => {
    if (saving) return;
    setSaving(true);
    try {
      const bw = Number(bodyweightInput.trim());
      if (Number.isFinite(bw) && bw >= 25 && bw <= 450) {
        const bwKg = toKg(bw, selectedUnit);
        if (bwKg >= 20 && bwKg <= 500) {
          await onAddMeasurement({
            date: todayIsoDate(),
            bodyweightKg: bwKg,
            notes: 'Starting baseline from onboarding',
          });
        }
      }

      const target = Number(goalTargetInput.trim());
      if (Number.isFinite(target) && target > 0 && target <= 1500) {
        const targetKg = toKg(target, selectedUnit);
        if (targetKg > 0) {
          await onSaveGoal({
            title: `${goalExercise} — ${target} ${selectedUnit}`,
            exerciseName: goalExercise,
            metricType: 'weight',
            targetValue: targetKg,
            startValue: 0,
            targetDate: futureIsoDate(84),
          });
        }
      }

      onComplete({
        focus,
        preferredSplitId: selectedTemplate?.id ?? 'tpl_push_strength',
        startTemplate: launchWorkout ? selectedTemplate : undefined,
      });
    } catch {
      onComplete({
        focus,
        preferredSplitId: selectedTemplate?.id ?? 'tpl_push_strength',
        startTemplate: launchWorkout ? selectedTemplate : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const stepLabels = ['Welcome & Units', 'Training Goal', 'Starter Split', 'Ready to Train'];

  return (
    <div
      aria-label="Maloxie Customer Onboarding"
      className="relative min-h-[100dvh] w-full overflow-x-clip bg-[#FFFFFF] text-[#261A66] flex flex-col"
    >
      <div className="fixed inset-0 z-0 pointer-events-none">
        <HoloMosaic
          color="#eae6f8"
          metalColor="#4c3bb5"
          spectrum="cool"
          tileSize={1.06}
          gap={0.095}
          roundness={0.22}
          bevel={0.62}
          scatter={0.32}
          tilt={0.38}
          swirl={0.95}
          ripple={0.52}
          bands={1.35}
          softness={0.55}
          intensity={0.48}
          saturation={0.65}
          glitter={0.22}
          sheen={0.85}
          grain={0.015}
          speed={0.3}
          opacity={0.95}
          intro
          paused={false}
          dpr={1.15}
          mouseInteraction
          mouseStrength={0.62}
          mouseRadius={0.3}
          flipOnClick
          lightMode
        />
      </div>

      <div className="relative z-10 flex-1 flex flex-col justify-between max-w-3xl w-full mx-auto px-5 sm:px-8 py-6 sm:py-9">
        {/* Top Onboarding Header */}
        <header className="flex items-center justify-between gap-4 pb-5">
          <div className="inline-flex items-center gap-2.5">
            <span aria-hidden="true" className="maloxie-logo-mark h-5 w-6 shrink-0" />
            <span className="font-display text-[20px] font-bold tracking-[-0.035em] text-[#261A66]">
              Maloxie
            </span>
          </div>

          <MaloxieButton
            variant="subtle"
            size="xs"
            onClick={onSkip}
            disabled={saving}
            data-testid="onboarding-skip-btn"
          >
            Skip for now
          </MaloxieButton>
        </header>

        {/* Main Onboarding Card */}
        <main className="flex-1 flex items-center justify-center py-2">
          <section className="w-full maloxie-block p-6 sm:p-9 space-y-7">
            {/* Step Progress Track */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-mono font-semibold text-[#C84608] tabular-nums">
                  STEP 0{step + 1} / 0{TOTAL_STEPS}
                </span>
                <span className="font-medium text-[#5B528C]">{stepLabels[step]}</span>
              </div>
              <div className="grid grid-cols-4 gap-2" aria-hidden="true">
                {Array.from({ length: TOTAL_STEPS }).map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-1.5 rounded-full transition-colors duration-300 ${
                      idx <= step ? 'bg-[#EF5F18]' : 'bg-[#261A66]/12'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Step 1: Welcome & Units */}
            {step === 0 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-[-0.03em] text-[#261A66]">
                    Welcome to Maloxie
                  </h1>
                  <p className="text-sm text-[#5B528C] leading-relaxed">
                    {planName
                      ? `Your ${planName} subscription is active. Let’s take 30 seconds to set up your training workspace.`
                      : 'Let’s take 30 seconds to personalize your training workspace so your first session is ready to go.'}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[#261A66]">
                    Preferred Weight Unit
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {(['kg', 'lbs'] as const).map((u) => {
                      const active = selectedUnit === u;
                      return (
                        <button
                          key={u}
                          type="button"
                          onClick={() => handleUnitPick(u)}
                          data-testid={`onboarding-unit-${u}`}
                          className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#EF5F18] bg-[#FFF7F3]'
                              : 'border-[#261A66]/14 bg-[#F7F6FC] hover:border-[#261A66]/30'
                          }`}
                        >
                          <p className="font-mono text-lg font-bold text-[#261A66]">
                            {u.toUpperCase()}
                          </p>
                          <p className="text-xs text-[#5B528C] mt-0.5">
                            {u === 'kg' ? 'Kilograms & cm' : 'Pounds & inches'}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="onboarding-bw-input"
                    className="block text-xs font-semibold text-[#261A66]"
                  >
                    Starting Bodyweight <span className="font-normal text-[#5B528C]">(optional)</span>
                  </label>
                  <div className="flex items-center gap-2.5">
                    <input
                      id="onboarding-bw-input"
                      type="number"
                      step="0.1"
                      min="25"
                      max="450"
                      value={bodyweightInput}
                      onChange={(e) => setBodyweightInput(e.target.value)}
                      placeholder={selectedUnit === 'lbs' ? 'e.g. 175' : 'e.g. 79.5'}
                      className="maloxie-input w-full max-w-[220px] px-3.5 py-2.5 text-sm font-mono tabular-nums"
                    />
                    <span className="text-xs font-mono font-semibold text-[#5B528C]">
                      {selectedUnit}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5B528C]">
                    Logs your first entry in Body Metrics so progress charts start immediately.
                  </p>
                </div>
              </div>
            )}

            {/* Step 2: Focus & Optional First Goal */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-[-0.03em] text-[#261A66]">
                    What are you training for?
                  </h1>
                  <p className="text-sm text-[#5B528C] leading-relaxed">
                    Choose your primary focus and optionally set a 12-week target lift.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {FOCUS_OPTIONS.map((option) => {
                    const active = focus === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => handleFocusPick(option)}
                        data-testid={`onboarding-focus-${option.id}`}
                        className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer space-y-1 ${
                          active
                            ? 'border-[#EF5F18] bg-[#FFF7F3]'
                            : 'border-[#261A66]/14 bg-[#F7F6FC] hover:border-[#261A66]/30'
                        }`}
                      >
                        <p className="text-sm font-display font-semibold text-[#261A66]">
                          {option.title}
                        </p>
                        <p className="text-xs text-[#5B528C] leading-snug">
                          {option.description}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-2xl border border-[#261A66]/12 bg-[#F7F6FC] p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#261A66]">
                    <HugeiconsIcon icon={Target01Icon} size={15} className="text-[#EF5F18]" />
                    <span>
                      Set a 12-Week Strength Goal{' '}
                      <span className="font-normal text-[#5B528C]">(optional)</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <select
                      aria-label="Target lift"
                      value={goalExercise}
                      onChange={(e) => setGoalExercise(e.target.value)}
                      className="maloxie-input sm:col-span-2 px-3 py-2.5 text-sm"
                    >
                      {STARTER_GOAL_LIFTS.map((lift) => (
                        <option key={lift} value={lift}>
                          {lift}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-2">
                      <input
                        aria-label={`Target weight in ${selectedUnit}`}
                        type="number"
                        step="0.5"
                        min="1"
                        max="1500"
                        value={goalTargetInput}
                        onChange={(e) => setGoalTargetInput(e.target.value)}
                        placeholder={selectedUnit === 'lbs' ? '225' : '100'}
                        className="maloxie-input w-full px-3 py-2.5 text-sm font-mono tabular-nums"
                      />
                      <span className="text-xs font-mono font-semibold text-[#5B528C] shrink-0">
                        {selectedUnit}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Starter Workout Split */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-[-0.03em] text-[#261A66]">
                    Pick your first workout split
                  </h1>
                  <p className="text-sm text-[#5B528C] leading-relaxed">
                    Every template is pre-loaded with sets, reps, rest intervals, and form cues. You can edit or add custom splits anytime.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {starterTemplates.map((tpl) => {
                    const active = selectedTemplate?.id === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setSelectedTemplateId(tpl.id)}
                        data-testid={`onboarding-template-${tpl.id}`}
                        className={`w-full rounded-2xl border p-4 text-left transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                          active
                            ? 'border-[#EF5F18] bg-[#FFF7F3]'
                            : 'border-[#261A66]/14 bg-[#F7F6FC] hover:border-[#261A66]/30'
                        }`}
                      >
                        <div className="space-y-1 min-w-0">
                          <p className="text-sm font-display font-semibold text-[#261A66]">
                            {tpl.name}
                          </p>
                          <p className="text-xs text-[#5B528C] leading-snug">
                            {tpl.description}
                          </p>
                        </div>
                        <span className="text-[11px] font-mono font-semibold text-[#C84608] whitespace-nowrap shrink-0 pt-0.5 tabular-nums">
                          {tpl.exercises.length} lifts
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 4: Quick Tour & Launch */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-[-0.03em] text-[#261A66]">
                    You’re ready to train
                  </h1>
                  <p className="text-sm text-[#5B528C] leading-relaxed">
                    Here’s how to get the most out of Maloxie from day one.
                  </p>
                </div>

                <div className="divide-y divide-[#261A66]/10 border-y border-[#261A66]/10">
                  <div className="py-3.5 flex items-start gap-3.5">
                    <span className="h-9 w-9 rounded-xl bg-[#EF5F18]/12 text-[#C84608] inline-flex items-center justify-center shrink-0">
                      <HugeiconsIcon icon={Dumbbell01Icon} size={18} />
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-sm font-display font-semibold text-[#261A66]">
                        Log Sets &amp; Automatic PRs
                      </p>
                      <p className="text-xs text-[#5B528C] leading-snug">
                        Track weight, reps, RPE, warm-ups, and rest timers. Personal records and estimated 1RM update automatically.
                      </p>
                    </div>
                  </div>

                  <div className="py-3.5 flex items-start gap-3.5">
                    <span className="h-9 w-9 rounded-xl bg-[#261A66]/8 text-[#261A66] inline-flex items-center justify-center shrink-0">
                      <HugeiconsIcon icon={CheckmarkCircle02Icon} size={18} />
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-sm font-display font-semibold text-[#261A66]">
                        Works Offline at the Gym
                      </p>
                      <p className="text-xs text-[#5B528C] leading-snug">
                        Install Maloxie to your home screen for instant offline access to all 5 tabs, 26 exercise form guides, and local saving.
                      </p>
                    </div>
                  </div>

                  <div className="py-3.5 flex items-start gap-3.5">
                    <span className="h-9 w-9 rounded-xl bg-[#EF5F18]/12 text-[#C84608] inline-flex items-center justify-center shrink-0">
                      <HugeiconsIcon icon={SparklesIcon} size={18} />
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-sm font-display font-semibold text-[#261A66]">
                        Crystal Ball AI Coach
                      </p>
                      <p className="text-xs text-[#5B528C] leading-snug">
                        Generate custom multi-week programs and ask progression or recovery questions—works both online and offline.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <MaloxieButton
                    variant="primary"
                    size="lg"
                    disabled={saving}
                    onClick={() => void handleFinish(true)}
                    data-testid="onboarding-start-workout-btn"
                  >
                    <span>
                      {saving ? 'Saving...' : `Start ${selectedTemplate?.splitType ?? 'First'} Workout`}
                    </span>
                    <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
                  </MaloxieButton>

                  <MaloxieButton
                    variant="secondary"
                    size="lg"
                    disabled={saving}
                    onClick={() => void handleFinish(false)}
                    data-testid="onboarding-open-dashboard-btn"
                  >
                    Open Dashboard
                  </MaloxieButton>
                </div>
              </div>
            )}

            {/* Navigation Footer for steps 1-3 */}
            {step < TOTAL_STEPS - 1 && (
              <div className="pt-4 border-t border-[#261A66]/[0.1] flex items-center justify-between gap-3">
                <MaloxieButton
                  variant="subtle"
                  size="md"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={step === 0}
                >
                  <HugeiconsIcon icon={ArrowLeft01Icon} size={15} />
                  <span>Back</span>
                </MaloxieButton>

                <MaloxieButton
                  variant="primary"
                  size="md"
                  onClick={() => setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1))}
                  data-testid="onboarding-next-btn"
                >
                  <span>Continue</span>
                  <HugeiconsIcon icon={ArrowRight01Icon} size={15} />
                </MaloxieButton>
              </div>
            )}

            {step === TOTAL_STEPS - 1 && (
              <div className="pt-2 flex items-center justify-between">
                <MaloxieButton
                  variant="subtle"
                  size="sm"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={saving}
                >
                  <HugeiconsIcon icon={ArrowLeft01Icon} size={14} />
                  <span>Back</span>
                </MaloxieButton>
                <span className="text-[11px] text-[#5B528C]">
                  You can reopen this anytime via <strong>Setup Guide</strong> in the header.
                </span>
              </div>
            )}
          </section>
        </main>
      </div>

      <OfflineIndicator />
    </div>
  );
};

export default CustomerOnboarding;
