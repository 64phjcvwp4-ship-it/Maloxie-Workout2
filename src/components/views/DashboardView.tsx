import React, { useMemo, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Activity01Icon,
  AiBrain01Icon,
  Award01Icon,
  BodyWeightIcon,
  Calendar03Icon,
  ChartLineData01Icon,
  Dumbbell01Icon,
  Moon02Icon,
  Target01Icon,
} from '@hugeicons/core-free-icons';
import { useMaloxie } from '../../context/MaloxieContext';
import { useLanguage } from '../../context/LanguageContext';
import { MagicBento, MagicBentoCard } from '../ui/MagicBento';
import InfiniteSpiral from '../InfiniteSpiral';
import Strands from '../Strands';
import MetallicPaint from '../MetallicPaint';
import { MaloxieButton } from '../ui/MaloxieButton';
import { VisualGuideCard } from '../ui/VisualGuideCard';
import { TactilePillButton } from '../ui/UiverseControls';
import { useSpiralChartItems } from '../SpiralChartCards';
import { formatVolume, formatWeight, fromKg } from '../../utils/units';
import type { WorkspaceTab } from '../../types/training';

interface DashboardViewProps {
  onNavigate: (tab: WorkspaceTab) => void;
  onAskCrystalBall: (prompt: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigate,
  onAskCrystalBall,
}) => {
  const {
    user,
    profile,
    unit,
    workouts,
    prs,
    measurements,
    goals,
    dataLoading,
  } = useMaloxie();
  const { t } = useLanguage();

  const [quickPrompt, setQuickPrompt] = useState('');
  const [emblemReplayKey, setEmblemReplayKey] = useState(0);

  const metrics = useMemo(() => {
    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 7);
    const fourteenDaysAgo = new Date(now);
    fourteenDaysAgo.setDate(now.getDate() - 14);
    const monthPrefix = now.toISOString().slice(0, 7);

    let weekVolumeKg = 0;
    let prevWeekVolumeKg = 0;
    let weekSessions = 0;
    let weekSets = 0;
    let monthSessions = 0;
    let monthVolumeKg = 0;

    let rpeSum = 0;
    let rpeCount = 0;

    for (const w of workouts) {
      const d = new Date(`${w.date}T12:00:00`);
      if (d >= sevenDaysAgo) {
        weekVolumeKg += w.totalVolumeKg;
        weekSessions += 1;
        weekSets += w.totalSets;
      } else if (d >= fourteenDaysAgo) {
        prevWeekVolumeKg += w.totalVolumeKg;
      }
      if (w.date.startsWith(monthPrefix)) {
        monthSessions += 1;
        monthVolumeKg += w.totalVolumeKg;
      }
      if (d >= fourteenDaysAgo) {
        for (const ex of w.exercises) {
          for (const s of ex.sets) {
            if (s.rpe > 0) {
              rpeSum += s.rpe;
              rpeCount += 1;
            }
          }
        }
      }
    }

    const avgRpe = rpeCount > 0 ? Number((rpeSum / rpeCount).toFixed(1)) : 0;
    const volumeDeltaPct =
      prevWeekVolumeKg > 0
        ? Math.round(((weekVolumeKg - prevWeekVolumeKg) / prevWeekVolumeKg) * 100)
        : null;

    const latestWorkout = workouts[0] ?? null;
    const latestWeight = measurements[0]?.bodyweightKg ?? null;

    return {
      weekVolumeKg,
      weekSessions,
      weekSets,
      monthSessions,
      monthVolumeKg,
      volumeDeltaPct,
      avgRpe,
      latestWorkout,
      latestWeight,
    };
  }, [measurements, workouts]);

  const spiralItems = useSpiralChartItems({
    workouts,
    prs,
    measurements,
    goals,
    unit,
    onOpenProgress: () => onNavigate('progress'),
  });

  const primaryGoal = goals.find((g) => g.status === 'active') ?? goals[0] ?? null;

  const computeGoalProgress = (goal: typeof primaryGoal) => {
    if (!goal) return { currentKg: 0, pct: 0 };
    let currentKg = goal.startValue;
    if (goal.metricType === 'bodyweight') {
      currentKg = measurements[0]?.bodyweightKg ?? goal.startValue;
    } else {
      const match = prs.find(
        (p) => p.exerciseName.toLowerCase() === goal.exerciseName.toLowerCase()
      );
      if (match) {
        currentKg =
          goal.metricType === 'e1rm'
            ? match.bestEstimated1RMKg
            : goal.metricType === 'volume'
              ? match.bestSetVolumeKg
              : match.bestWeightKg;
      }
    }
    const span = goal.targetValue - goal.startValue;
    const pct =
      span !== 0
        ? Math.min(100, Math.max(0, Math.round(((currentKg - goal.startValue) / span) * 100)))
        : currentKg >= goal.targetValue
          ? 100
          : 0;
    return { currentKg, pct };
  };

  const goalStats = computeGoalProgress(primaryGoal);

  const handleQuickAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPrompt.trim()) {
      onNavigate('ai');
      return;
    }
    onAskCrystalBall(quickPrompt.trim());
  };

  return (
    <div className="space-y-8">
      {/* Unified Studio Hero Showcase */}
      <div className="maloxie-enter">
        <div className="maloxie-block p-6 lg:p-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#C84608]">
                {t.dashboard.kickerBase} ·{' '}
                {profile?.activeDeloadWeek ? t.dashboard.deloadActive : t.dashboard.accumulationPhase}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-display font-bold tracking-[-0.035em] leading-[1.06] text-[#261A66] text-balance">
                {user
                  ? `${t.dashboard.welcomeBack}, ${profile?.displayName?.split(' ')[0] || 'Athlete'}`
                  : t.dashboard.guestHeadline}
              </h1>
              <p className="text-sm sm:text-[15px] text-[#5B528C] max-w-2xl leading-relaxed">
                {workouts.length === 0
                  ? t.dashboard.emptySubtitle
                  : `${workouts.length} ${t.dashboard.sessions} · ${prs.length} PR · Avg 14d RPE ${metrics.avgRpe || '—'}`}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <TactilePillButton onClick={() => onNavigate('logger')}>
                  <HugeiconsIcon icon={Dumbbell01Icon} size={16} />
                  {t.nav.logWorkout}
                </TactilePillButton>
                <MaloxieButton
                  variant="secondary"
                  size="md"
                  onClick={() => onNavigate('ai')}
                >
                  {t.dashboard.askMaloxieAi}
                </MaloxieButton>
              </div>
            </div>

            <div className="lg:col-span-5 flex items-center justify-center">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setEmblemReplayKey((k) => k + 1)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setEmblemReplayKey((k) => k + 1);
                  }
                }}
                title="Replay metallic reveal"
                aria-label="Maloxie Metallic Paint Emblem"
                className="relative w-full h-[296px] sm:h-[316px] cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-[#EF5F18]"
              >
                <MetallicPaint
                  imageSrc="/assets/maloxie-logo-mask.png"
                  color="#ff6d24"
                  backgroundColor="transparent"
                  density={2.15}
                  softness={0.14}
                  dispersion={0.32}
                  distortion={0.08}
                  edgeBend={0.68}
                  angle={68}
                  speed={1.0}
                  scale={0.9}
                  mouseTilt={0.75}
                  dpr={1.35}
                  replayKey={emblemReplayKey}
                  lightMode
                  intro
                />
              </div>
            </div>
          </div>

          {!user && (
            <div className="pt-5 border-t border-[#261A66]/[0.08] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  index: '01',
                  title: 'Set-by-Set Telemetry',
                  desc: 'Track Sets × Reps × Weight, RPE 1–10, rest timers, warm-ups, and previous-session deltas.',
                },
                {
                  index: '02',
                  title: 'Auto PR & Overload',
                  desc: 'Instant Personal Record detection, Epley 1RM estimates, weekly tonnage, and monthly trends.',
                },
                {
                  index: '03',
                  title: 'Readiness & Metrics',
                  desc: 'Link sleep quality, energy, injury notes, deload weeks, and full body measurements.',
                },
                {
                  index: '04',
                  title: 'Maloxie AI Crystal Ball',
                  desc: 'Ask training questions grounded in your history or generate multi-week & deload blocks.',
                },
              ].map((item) => (
                <div key={item.title} className="space-y-1.5">
                  <p className="text-[11px] font-mono tabular-nums text-[#C84608]">{item.index}</p>
                  <h2 className="text-sm font-display font-semibold text-[#261A66] tracking-tight">
                    {item.title}
                  </h2>
                  <p className="text-xs text-[#5B528C] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* MagicBento Telemetry Grid */}
      <MagicBento gap={14}>
        {/* Card 1: Weekly Volume (2 cols) */}
        <MagicBentoCard className="lg:col-span-2 p-6 flex flex-col justify-between min-h-[200px]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#5B528C]">{t.dashboard.weeklyVolumeSummary}</p>
              <p className="text-3xl sm:text-4xl font-mono font-semibold tabular-nums text-[#261A66] mt-2">
                {dataLoading ? '—' : formatVolume(metrics.weekVolumeKg, unit)}
              </p>
            </div>
            <HugeiconsIcon icon={ChartLineData01Icon} size={20} className="text-[#EF5F18]" />
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#5B528C] pt-5 border-t border-[#261A66]/[0.08] mt-4">
            <span className="font-mono tabular-nums">
              {metrics.weekSessions} {t.dashboard.sessionsThisWeek}
            </span>
            <span aria-hidden="true" className="text-[#261A66]/35">·</span>
            <span className="font-mono tabular-nums">{metrics.weekSets} {t.dashboard.workingSets}</span>
            {metrics.volumeDeltaPct !== null && (
              <>
                <span aria-hidden="true" className="text-[#261A66]/35">·</span>
                <span
                  className={`font-mono tabular-nums ${
                    metrics.volumeDeltaPct >= 0 ? 'text-[#261A66]' : 'text-[#C84608]'
                  }`}
                >
                  {metrics.volumeDeltaPct >= 0 ? '+' : ''}
                  {metrics.volumeDeltaPct}% {t.dashboard.vsLastWeek}
                </span>
              </>
            )}
          </div>
        </MagicBentoCard>

        {/* Card 2: Monthly Overview */}
        <MagicBentoCard
          onClick={() => onNavigate('progress')}
          className="p-6 flex flex-col justify-between min-h-[200px]"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#5B528C]">{t.dashboard.monthlyProgress}</p>
              <p className="text-3xl font-mono font-semibold tabular-nums text-[#261A66] mt-2">
                {metrics.monthSessions} <span className="text-sm font-sans text-[#5B528C] font-normal">{t.dashboard.sessions}</span>
              </p>
            </div>
            <HugeiconsIcon icon={Calendar03Icon} size={19} className="text-[#261A66]" />
          </div>
          <div className="space-y-1 pt-4 border-t border-[#261A66]/[0.08]">
            <p className="text-xs text-[#5B528C]">{t.dashboard.monthlyTonnage}</p>
            <p className="text-sm font-mono tabular-nums text-[#261A66]">
              {formatVolume(metrics.monthVolumeKg, unit)}
            </p>
          </div>
        </MagicBentoCard>

        {/* Card 3: Readiness & Deload */}
        <MagicBentoCard
          onClick={() => onNavigate('progress')}
          className="p-6 flex flex-col justify-between min-h-[200px]"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#5B528C]">{t.dashboard.readinessDeload}</p>
              <p className="text-2xl font-display font-semibold text-[#261A66] mt-2">
                {profile?.activeDeloadWeek
                  ? t.dashboard.deloadProtocol
                  : metrics.avgRpe >= 8.8
                    ? t.dashboard.highFatigue
                    : t.dashboard.readyToPush}
              </p>
            </div>
            <HugeiconsIcon icon={Moon02Icon} size={19} className="text-[#261A66]" />
          </div>
          <div className="flex items-center justify-between text-xs text-[#5B528C] pt-4 border-t border-[#261A66]/[0.08]">
            <span className="font-mono tabular-nums">
              {t.dashboard.sleep} {metrics.latestWorkout ? `${metrics.latestWorkout.sleepHours}h (${metrics.latestWorkout.sleepQuality}/10)` : '—'}
            </span>
            <span className="font-mono tabular-nums">
              {t.dashboard.energy} {metrics.latestWorkout ? `${metrics.latestWorkout.energyLevel}/10` : '—'}
            </span>
          </div>
        </MagicBentoCard>

        {/* Card 4: Personal Records Leaderboard (2 cols) */}
        <MagicBentoCard
          onClick={() => onNavigate('progress')}
          className="lg:col-span-2 p-6 flex flex-col justify-between min-h-[220px]"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs font-medium text-[#5B528C]">{t.dashboard.personalRecords}</p>
              <h2 className="text-lg font-display font-semibold text-[#261A66]">
                {t.dashboard.topTrackedLifts}
              </h2>
            </div>
            <HugeiconsIcon icon={Award01Icon} size={19} className="text-[#EF5F18]" />
          </div>
          {prs.length === 0 ? (
            <p className="text-sm text-[#5B528C]">
              {t.dashboard.noPrsYet}
            </p>
          ) : (
            <div className="divide-y divide-[#261A66]/[0.08]">
              {prs.slice(0, 3).map((pr) => (
                <div key={pr.id} className="py-2.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#261A66] truncate">{pr.exerciseName}</p>
                    <p className="text-xs text-[#5B528C]">
                      {pr.muscleGroup} · <span className="font-mono">{pr.achievedAt}</span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-mono tabular-nums text-[#C84608] font-semibold">
                      {formatWeight(pr.bestWeightKg, unit)} × {pr.bestWeightReps}
                    </p>
                    <p className="text-[11px] font-mono tabular-nums text-[#5B528C]">
                      e1RM {formatWeight(pr.bestEstimated1RMKg, unit)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </MagicBentoCard>

        {/* Card 5: Goal Progress & Bodyweight */}
        <MagicBentoCard
          onClick={() => onNavigate('library')}
          className="p-6 flex flex-col justify-between min-h-[220px]"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#5B528C]">{t.dashboard.primaryGoal}</p>
              <h2 className="text-base font-display font-semibold text-[#261A66] mt-1 line-clamp-2">
                {primaryGoal ? primaryGoal.title : t.dashboard.setStrengthGoal}
              </h2>
            </div>
            <HugeiconsIcon icon={Target01Icon} size={19} className="text-[#EF5F18]" />
          </div>
          {primaryGoal ? (
            <div className="space-y-2 mt-4">
              <div className="flex justify-between text-xs font-mono tabular-nums text-[#5B528C]">
                <span>{fromKg(goalStats.currentKg, unit)} {unit}</span>
                <span className="text-[#261A66]">{fromKg(primaryGoal.targetValue, unit)} {unit}</span>
              </div>
              <div className="h-1.5 rounded-full bg-[#261A66]/[0.08] overflow-hidden">
                <div
                  style={{ width: `${goalStats.pct}%` }}
                  className="h-full bg-gradient-to-r from-[#EF5F18] to-[#261A66] rounded-full transition-all"
                />
              </div>
              <p className="text-[11px] font-mono text-[#5B528C]">
                {goalStats.pct}% {t.dashboard.complete} · {t.dashboard.target} {primaryGoal.targetDate}
              </p>
            </div>
          ) : (
            <p className="text-xs text-[#5B528C] mt-4">
              {t.dashboard.exampleGoal}
            </p>
          )}
          <div className="pt-3 border-t border-[#261A66]/[0.08] flex items-center justify-between text-xs">
            <span className="text-[#5B528C] flex items-center gap-1.5">
              <HugeiconsIcon icon={BodyWeightIcon} size={14} />
              {t.dashboard.bodyweight}
            </span>
            <span className="font-mono tabular-nums text-[#261A66]">
              {metrics.latestWeight ? formatWeight(metrics.latestWeight, unit) : t.dashboard.notLogged}
            </span>
          </div>
        </MagicBentoCard>

        {/* Card 6: Maloxie AI Crystal Ball Portal */}
        <MagicBentoCard className="p-5 flex flex-col justify-between min-h-[220px]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#C84608]">{t.nav.ai}</p>
              <h2 className="text-base font-display font-semibold text-[#261A66]">{t.dashboard.crystalBall}</h2>
            </div>
            <HugeiconsIcon icon={AiBrain01Icon} size={19} className="text-[#EF5F18]" />
          </div>
          <div
            onClick={() => onNavigate('ai')}
            className="h-24 w-full my-1 cursor-pointer"
            title={t.dashboard.askMaloxieAi}
          >
            <Strands
              glass
              lightMode
              glassSize={1.05}
              energy={0.7}
              colors={['#ef5f18', '#ff7a33', '#d44807', '#ffffff', '#6d5cd6', '#3c2a96', '#261a66']}
              count={3}
              maxDevicePixelRatio={1.25}
            />
          </div>
          <form onSubmit={handleQuickAsk} className="flex gap-2">
            <input
              type="text"
              value={quickPrompt}
              onChange={(e) => setQuickPrompt(e.target.value)}
              placeholder={t.dashboard.askPromptPlaceholder}
              className="flex-1 min-w-0 maloxie-input px-3.5 py-2 text-xs placeholder:text-[#5B528C]/65"
            />
            <MaloxieButton
              type="submit"
              variant="primary"
              size="sm"
            >
              {t.dashboard.ask}
            </MaloxieButton>
          </form>
        </MagicBentoCard>
      </MagicBento>

      {!dataLoading && workouts.length === 0 && measurements.length === 0 && goals.length === 0 && (
        <section className="maloxie-block p-6 lg:p-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#261A66]/[0.08] pb-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#C84608]">{t.guides.newAthleteTitle}</p>
              <p className="text-sm text-[#5B528C] max-w-2xl leading-relaxed">
                {t.guides.newAthleteDesc}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <MaloxieButton variant="primary" size="sm" onClick={() => onNavigate('logger')}>
                {t.nav.logWorkout}
              </MaloxieButton>
              <MaloxieButton variant="secondary" size="sm" onClick={() => onNavigate('progress')}>
                {t.nav.progress}
              </MaloxieButton>
              <MaloxieButton variant="subtle" size="sm" onClick={() => onNavigate('library')}>
                {t.library.goalsTab}
              </MaloxieButton>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            <VisualGuideCard
              illustration="volume-e1rm"
              kicker={t.guides.volumeKicker}
              title={t.guides.volumeTitle}
              description={t.guides.volumeDesc}
            />
            <VisualGuideCard
              illustration="rpe"
              kicker={t.guides.rpeKicker}
              title={t.guides.rpeTitle}
              description={t.guides.rpeDesc}
              labels={{
                rpeLight: t.guides.rpeLight,
                rpeModerate: t.guides.rpeModerate,
                rpeOptimal: t.guides.rpeOptimal,
                rpeHeavy: t.guides.rpeHeavy,
                rpeMax: t.guides.rpeMax,
                rpeRirUnit: t.guides.rpeRirUnit,
              }}
            />
          </div>
        </section>
      )}

      {/* Progress Showcase: InfiniteSpiral + Recent Sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 relative maloxie-block overflow-hidden min-h-[420px] flex flex-col">
          <div className="relative z-30 p-5 border-b border-[#261A66]/[0.08] flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#C84608]">{t.dashboard.analyticsOrbit}</p>
              <h2 className="text-lg font-display font-semibold text-[#261A66]">
                {t.dashboard.trainingGraphs}
              </h2>
            </div>
            <MaloxieButton
              variant="subtle"
              size="xs"
              onClick={() => onNavigate('progress')}
            >
              {t.dashboard.viewCharts}
            </MaloxieButton>
          </div>
          <div className="relative flex-1 min-h-[360px]">
            <InfiniteSpiral
              items={spiralItems}
              speed={0.42}
              animationMode="all"
              radius={146}
              cardWidth={182}
              cardHeight={120}
              verticalSpacing={64}
              perspective={1050}
              cardRadius={16}
              centerScale={1.18}
              edgeBlur={0}
              cardsPerTurn={6}
              pauseOnHover
              direction="up"
              edgeFade={0.28}
              grayscale={0}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[4.5rem] z-20 bg-gradient-to-t from-white/95 via-white/65 to-transparent"
            />
          </div>
        </div>

        {/* Recent Workouts Ledger — Single Elevation with Hairline Dividers */}
        <div className="lg:col-span-7 relative maloxie-block overflow-hidden flex flex-col min-h-[420px]">
          <div className="p-5 border-b border-[#261A66]/[0.08] flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#5B528C]">{t.dashboard.trainingFeed}</p>
              <h2 className="text-lg font-display font-semibold text-[#261A66]">
                {t.dashboard.recentSessions}
              </h2>
            </div>
            <MaloxieButton
              variant="secondary"
              size="sm"
              onClick={() => onNavigate('logger')}
            >
              {t.dashboard.openLogger}
            </MaloxieButton>
          </div>

          <div className="relative flex-1 overflow-y-auto max-h-[360px]">
            {workouts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 px-6 space-y-3">
                <HugeiconsIcon icon={Activity01Icon} size={26} className="text-[#EF5F18]" />
                <p className="text-sm font-medium text-[#261A66]">{t.dashboard.noWorkoutsYet}</p>
                <p className="text-xs text-[#5B528C] max-w-sm">
                  {t.dashboard.noWorkoutsDesc}
                </p>
                <MaloxieButton
                  variant="primary"
                  size="md"
                  onClick={() => onNavigate('logger')}
                >
                  {t.dashboard.logFirstWorkout}
                </MaloxieButton>
              </div>
            ) : (
              <div className="divide-y divide-[#261A66]/[0.08]">
                {workouts.slice(0, 6).map((w) => (
                  <div
                    key={w.id}
                    onClick={() => onNavigate('logger')}
                    className="px-5 py-4 hover:bg-[#261A66]/[0.025] transition-colors cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#261A66]">
                          {w.title}
                          {w.isDeload ? ` · ${t.logger.deload}` : ''}
                        </p>
                        <p className="text-xs text-[#5B528C] mt-0.5">
                          <span className="font-mono tabular-nums">{w.date}</span> ·{' '}
                          <span className="font-mono tabular-nums">{w.exercises.length}</span> {t.dashboard.exercisesLabel} ·{' '}
                          <span className="font-mono tabular-nums">{w.totalSets}</span> {t.dashboard.setsLabel}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-mono tabular-nums text-[#C84608] font-semibold">
                          {formatVolume(w.totalVolumeKg, unit)}
                        </p>
                        <p className="text-[11px] font-mono tabular-nums text-[#5B528C] mt-0.5">
                          {t.dashboard.energy} {w.energyLevel}/10 · {t.dashboard.sleep} {w.sleepHours}h
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none sticky bottom-0 inset-x-0 h-[3.25rem] z-20 bg-gradient-to-t from-white/95 via-white/65 to-transparent"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
