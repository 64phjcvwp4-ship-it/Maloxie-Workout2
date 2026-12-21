import React, { useEffect, useMemo, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  AiBrain01Icon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  Delete02Icon,
} from '@hugeicons/core-free-icons';
import Strands from '../Strands';
import Crosshair from '../Crosshair';
import { MaloxieButton, MaloxieIconButton } from '../ui/MaloxieButton';
import { VisualGuideCard } from '../ui/VisualGuideCard';
import { TactilePillButton } from '../ui/UiverseControls';
import { useMaloxie } from '../../context/MaloxieContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  generateCoachResponse,
  generateTrainingProgram,
} from '../../services/maloxieEngine';
import type { AiProgramWeek, AiTrainingProgram } from '../../types/training';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface CrystalBallAiViewProps {
  initialPrompt?: string;
  onClearInitialPrompt?: () => void;
}

const STARTER_PROMPTS = [
  'Analyze my progressive overload across my recent workouts.',
  'Based on my RPE, sleep, and pain notes, should I take a deload week?',
  'How can I hit my active strength goal faster without burning out?',
  'Spot weak links or volume imbalances in my muscle group split.',
];

export const CrystalBallAiView: React.FC<CrystalBallAiViewProps> = ({
  initialPrompt,
  onClearInitialPrompt,
}) => {
  const {
    profile,
    unit,
    workouts,
    prs,
    measurements,
    goals,
    programs,
    saveAiProgram,
    applyProgramSessionsAsTemplates,
    toggleDeloadWeek,
    deleteProgram,
  } = useMaloxie();
  const { t } = useLanguage();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<'coach' | 'program'>('coach');
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'The Maloxie Crystal Ball is tuned to your live workout history, PRs, readiness scores, and goals. Ask any question about your training or switch to Program Builder to generate a multi-week block with a scheduled deload.',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Program builder inputs (start blank so athletes enter their own parameters)
  const [goalPrompt, setGoalPrompt] = useState('');
  const [durationWeeks, setDurationWeeks] = useState<number | ''>('');
  const [daysPerWeek, setDaysPerWeek] = useState<number | ''>('');
  const [splitPreference, setSplitPreference] = useState('');
  const [includeDeload, setIncludeDeload] = useState(true);
  const [programStatusMsg, setProgramStatusMsg] = useState<string | null>(null);

  const trainingContext = useMemo(() => {
    return {
      preferredUnit: unit,
      activeDeloadWeek: profile?.activeDeloadWeek ?? false,
      recentWorkouts: workouts.slice(0, 10).map((w) => ({
        date: w.date,
        title: w.title,
        isDeload: w.isDeload,
        energyLevel: w.energyLevel,
        sleepHours: w.sleepHours,
        sleepQuality: w.sleepQuality,
        injuryNotes: w.injuryNotes || '',
        totalVolumeKg: w.totalVolumeKg,
        exercises: w.exercises.map((e) => ({
          name: e.exerciseName,
          muscleGroup: e.muscleGroup,
          sets: e.sets.map((s) => ({
            reps: s.reps,
            weightKg: s.weightKg,
            rpe: s.rpe,
            notes: s.notes,
          })),
        })),
      })),
      personalRecords: prs.slice(0, 15).map((p) => ({
        exercise: p.exerciseName,
        bestWeightKg: p.bestWeightKg,
        reps: p.bestWeightReps,
        estimated1RMKg: p.bestEstimated1RMKg,
        date: p.achievedAt,
      })),
      recentBodyMeasurements: measurements.slice(0, 5),
      goals: goals.map((g) => ({
        title: g.title,
        exerciseName: g.exerciseName,
        metricType: g.metricType,
        targetValueKg: g.targetValue,
        targetDate: g.targetDate,
        status: g.status,
      })),
    };
  }, [goals, measurements, profile?.activeDeloadWeek, prs, unit, workouts]);

  const submitQuestion = async (textToAsk: string) => {
    const trimmed = textToAsk.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setQuestion('');
    setLoading(true);

    try {
      let answer = '';
      if (typeof navigator === 'undefined' || navigator.onLine) {
        try {
          const res = await fetch('/api/ai/coach', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              question: trimmed,
              history: nextHistory.slice(-6),
              trainingContext,
            }),
          });
          if (res.ok) {
            const data = await res.json();
            answer = typeof data.answer === 'string' ? data.answer : '';
          }
        } catch {
          // Fallback to local engine if backend is unavailable
        }
      }

      if (!answer) {
        answer = generateCoachResponse({
          question: trimmed,
          history: nextHistory.slice(-6),
          trainingContext,
        });
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          content: answer,
        },
      ]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to reach Maloxie AI.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      setMode('coach');
      void submitQuestion(initialPrompt);
      onClearInitialPrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  const handleGenerateProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMsg(null);
    setProgramStatusMsg(null);
    if (!goalPrompt.trim() || durationWeeks === '' || daysPerWeek === '' || !splitPreference) {
      setErrorMsg('Please enter your training goal, block length, weekly frequency, and preferred split.');
      return;
    }
    setLoading(true);

    try {
      let generated: Omit<AiTrainingProgram, 'id' | 'userId' | 'createdAt'> | null = null;
      if (typeof navigator === 'undefined' || navigator.onLine) {
        try {
          const res = await fetch('/api/ai/program', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              goalPrompt,
              durationWeeks,
              daysPerWeek,
              includeDeload,
              splitPreference,
              trainingContext,
            }),
          });
          if (res.ok) {
            const data = await res.json();
            generated = data.program as Omit<AiTrainingProgram, 'id' | 'userId' | 'createdAt'>;
          }
        } catch {
          // Fallback to local engine if backend is unavailable
        }
      }

      if (!generated) {
        generated = generateTrainingProgram({
          goalPrompt,
          durationWeeks,
          daysPerWeek,
          includeDeload,
          splitPreference,
          trainingContext,
        });
      }

      await saveAiProgram(generated);
      setProgramStatusMsg(`Saved "${generated.title}" to your training library.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to generate program.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyWeekAsTemplates = async (week: AiProgramWeek, programTitle: string) => {
    setProgramStatusMsg(null);
    const added = await applyProgramSessionsAsTemplates(week.sessions, `${programTitle} W${week.weekNumber}`);
    setProgramStatusMsg(`Added ${added} Week ${week.weekNumber} sessions into your Workout Templates.`);
    if (week.isDeload) {
      await toggleDeloadWeek(true, `${programTitle} · Week ${week.weekNumber} Deload`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Crystal Ball Interactive Stage */}
      <div
        ref={stageRef}
        className="relative maloxie-block overflow-hidden p-6 lg:p-8"
      >
        <Crosshair
          containerRef={stageRef}
          color="#261a66"
          thickness={1}
          opacity={0.32}
          smoothing={0.28}
          showCoordinates
          lineStyle="solid"
          clickPulse
        />

        <div className="relative z-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Crystal Ball Orb */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[360px] h-[320px] relative">
              <Strands
                glass
                lightMode
                glassSize={1.08}
                refraction={1.15}
                rim={1.1}
                dispersion={1.15}
                listening={loading || question.length > 0}
                energy={loading ? 1.45 : 0.72}
                colors={['#ef5f18', '#ff7a33', '#d44807', '#ffffff', '#6d5cd6', '#3c2a96', '#261a66']}
                count={3}
                speed={loading ? 1.55 : 0.95}
                maxDevicePixelRatio={1.15}
                interactive
                clickPulse
              />
            </div>
            <p className="text-xs text-[#5B528C] text-center">
              {loading ? t.ai.readingHistory : t.ai.clickToPulse}
            </p>
          </div>

          {/* Right Controls & Mode Selector */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="text-xs font-medium text-[#C84608]">{t.ai.kicker}</p>
              <h1 className="text-3xl font-display font-bold tracking-[-0.03em] text-[#261A66] mt-1 text-balance">
                {t.ai.headline}
              </h1>
              <p className="text-sm text-[#5B528C] mt-2 leading-relaxed">
                <span className="font-mono tabular-nums text-[#261A66]">{workouts.length}</span> {t.dashboard.sessions} ·{' '}
                <span className="font-mono tabular-nums text-[#261A66]">{prs.length}</span> PR ·{' '}
                <span className="font-mono tabular-nums text-[#261A66]">{goals.length}</span> {t.library.goalsTab} ({unit})
              </p>
            </div>

            <div className="inline-flex flex-wrap items-center gap-2">
              <MaloxieButton
                variant={mode === 'coach' ? 'primary' : 'subtle'}
                size="sm"
                onClick={() => setMode('coach')}
              >
                {t.ai.askCoachTab}
              </MaloxieButton>
              <MaloxieButton
                variant={mode === 'program' ? 'primary' : 'subtle'}
                size="sm"
                onClick={() => setMode('program')}
              >
                {t.ai.programBuilderTab}
              </MaloxieButton>
            </div>

            {mode === 'coach' ? (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {STARTER_PROMPTS.map((sp) => (
                    <MaloxieButton
                      key={sp}
                      variant="subtle"
                      size="xs"
                      onClick={() => submitQuestion(sp)}
                      disabled={loading}
                      className="!whitespace-normal !text-left !py-1.5 !h-auto"
                    >
                      {sp}
                    </MaloxieButton>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void submitQuestion(question);
                  }}
                  className="flex flex-col sm:flex-row gap-3 pt-1"
                >
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder={t.ai.askPlaceholder}
                    className="flex-1 maloxie-input px-4 py-3 text-sm placeholder:text-[#5B528C]/65"
                  />
                  <TactilePillButton type="submit" disabled={loading || !question.trim()}>
                    <HugeiconsIcon icon={AiBrain01Icon} size={16} />
                    {loading ? t.ai.consulting : t.ai.askCrystalBallBtn}
                  </TactilePillButton>
                </form>
              </div>
            ) : (
              <form onSubmit={handleGenerateProgram} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#5B528C] mb-1.5">
                    Program Focus &amp; Constraints
                  </label>
                  <input
                    type="text"
                    value={goalPrompt}
                    onChange={(e) => setGoalPrompt(e.target.value)}
                    placeholder="e.g., Build upper-body pressing strength while growing back and legs"
                    className="w-full maloxie-input px-4 py-2.5 text-sm placeholder:text-[#5B528C]/65"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#5B528C] mb-1">Weeks</label>
                    <select
                      value={durationWeeks}
                      onChange={(e) =>
                        setDurationWeeks(e.target.value === '' ? '' : Number(e.target.value))
                      }
                      required
                      className="w-full maloxie-input px-3 py-2 text-sm font-mono"
                    >
                      <option value="">Select weeks...</option>
                      {[3, 4, 6, 8].map((w) => (
                        <option key={w} value={w}>{w} Weeks</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5B528C] mb-1">Days / Week</label>
                    <select
                      value={daysPerWeek}
                      onChange={(e) =>
                        setDaysPerWeek(e.target.value === '' ? '' : Number(e.target.value))
                      }
                      required
                      className="w-full maloxie-input px-3 py-2 text-sm font-mono"
                    >
                      <option value="">Select days...</option>
                      {[3, 4, 5, 6].map((d) => (
                        <option key={d} value={d}>{d} Days</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5B528C] mb-1">Split</label>
                    <select
                      value={splitPreference}
                      onChange={(e) => setSplitPreference(e.target.value)}
                      required
                      className="w-full maloxie-input px-3 py-2 text-sm"
                    >
                      <option value="">Select split...</option>
                      <option value="Push / Pull / Legs">Push / Pull / Legs</option>
                      <option value="Upper / Lower">Upper / Lower</option>
                      <option value="Full Body">Full Body</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-2 text-xs text-[#261A66] cursor-pointer py-2">
                      <input
                        type="checkbox"
                        checked={includeDeload}
                        onChange={(e) => setIncludeDeload(e.target.checked)}
                        className="accent-[#EF5F18] w-4 h-4"
                      />
                      Final Week Deload
                    </label>
                  </div>
                </div>
                <MaloxieButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={loading}
                >
                  <HugeiconsIcon icon={Calendar03Icon} size={16} />
                  {loading ? t.ai.generatingProgram : t.ai.generateProgramBtn}
                </MaloxieButton>
              </form>
            )}

            {errorMsg && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800">
                {errorMsg}
              </div>
            )}
            {programStatusMsg && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-center gap-2">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} size={16} />
                {programStatusMsg}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Collapsible Visual Guide for AI & Alerts */}
      <VisualGuideCard
        illustration="ai-push"
        kicker={t.guides.aiPushKicker}
        title={t.guides.aiPushTitle}
        description={t.guides.aiPushDesc}
        collapsible
        defaultOpen={workouts.length === 0 && programs.length === 0}
        toggleShowLabel={t.guides.showGuide}
        toggleHideLabel={t.guides.hideGuide}
      />

      {/* Conversation Transcript or Generated Programs */}
      {mode === 'coach' ? (
        <div className="relative maloxie-block overflow-hidden">
          <div className="p-5 border-b border-[#261A66]/[0.08] flex items-center justify-between">
            <h2 className="text-base font-display font-semibold text-[#261A66]">
              {t.ai.coachingLog}
            </h2>
            <span className="text-xs text-[#5B528C]">
              Context-aware · <span className="font-mono">{unit}</span>
            </span>
          </div>
          <div className="relative max-h-[420px] overflow-y-auto p-5 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-3xl rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[#EF5F18]/12 border border-[#EF5F18]/40 text-[#261A66]'
                      : 'bg-[#F7F6FC] border border-[#261A66]/[0.14] text-[#261A66]'
                  }`}
                >
                  <p
                    className={`text-[11px] font-medium mb-1 ${
                      m.role === 'user' ? 'text-[#C84608]' : 'text-[#5B528C]'
                    }`}
                  >
                    {m.role === 'user' ? 'You' : 'Maloxie AI'}
                  </p>
                  {m.content}
                </div>
              </div>
            ))}
            <div
              aria-hidden="true"
              className="pointer-events-none sticky bottom-0 -mx-5 -mb-5 h-10 z-20 bg-gradient-to-t from-white/95 via-white/65 to-transparent"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {programs.length === 0 ? (
            <div className="maloxie-block p-8 text-center text-sm text-[#5B528C]">
              No multi-week programs generated yet. Configure your split above and let Maloxie AI construct your mesocycle and deload week.
            </div>
          ) : (
            programs.map((prog) => (
              <div
                key={prog.id}
                className="maloxie-block p-6 space-y-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#261A66]/[0.08] pb-4">
                  <div>
                    <p className="text-xs font-medium text-[#C84608]">
                      {prog.durationWeeks}-Week Block ·{' '}
                      {prog.deloadWeekNumber > 0
                        ? `Deload in Week ${prog.deloadWeekNumber}`
                        : 'No Deload'}
                    </p>
                    <h3 className="text-xl font-display font-bold text-[#261A66] mt-1">
                      {prog.title}
                    </h3>
                    <p className="text-xs text-[#5B528C] mt-1">{prog.focus}</p>
                  </div>
                  <MaloxieIconButton
                    onClick={() => deleteProgram(prog.id)}
                    aria-label="Delete Program"
                    title="Delete Program"
                    className="hover:!text-red-600"
                  >
                    <HugeiconsIcon icon={Delete02Icon} size={16} />
                  </MaloxieIconButton>
                </div>

                <div className="divide-y divide-[#261A66]/[0.08]">
                  {prog.weeks.map((wk) => (
                    <div key={wk.weekNumber} className="py-5 first:pt-0 last:pb-0 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-[#261A66]">
                            Week {wk.weekNumber}
                            {wk.isDeload ? ' — Scheduled Deload' : ' — Progressive Accumulation'}
                          </p>
                          <p className="text-xs text-[#5B528C]">{wk.summary}</p>
                        </div>
                        <MaloxieButton
                          variant="primary"
                          size="sm"
                          onClick={() => handleApplyWeekAsTemplates(wk, prog.title)}
                        >
                          {wk.isDeload ? 'Save Deload Templates & Activate' : 'Save Week as Templates'}
                        </MaloxieButton>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                        {wk.sessions.map((sess, idx) => (
                          <div
                            key={`${wk.weekNumber}-${idx}`}
                            className="border-t border-[#261A66]/[0.08] pt-3 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-[#261A66]">{sess.name}</p>
                              <span className="text-[11px] font-medium text-[#C84608]">
                                {sess.splitType}
                              </span>
                            </div>
                            <div className="space-y-1">
                              {sess.exercises.map((ex, eIdx) => (
                                <div
                                  key={eIdx}
                                  className="flex items-center justify-between text-[11px] text-[#5B528C] font-mono tabular-nums"
                                >
                                  <span className="truncate pr-2 text-[#261A66] font-sans">
                                    {ex.name}
                                  </span>
                                  <span className="shrink-0">
                                    {ex.targetSets}×{ex.targetReps} · RPE {ex.targetRpe}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default CrystalBallAiView;
