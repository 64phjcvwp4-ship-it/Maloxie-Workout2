import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ExerciseItem } from '../types/training';

export interface ExerciseFormGuideDetails {
  setup: string;
  execution: string;
  pattern: MovementPattern;
}

type MovementPattern =
  | 'bench_press'
  | 'incline_db'
  | 'cable_fly'
  | 'dip'
  | 'deadlift'
  | 'pullup'
  | 'barbell_row'
  | 'lat_pulldown'
  | 'chest_row'
  | 'back_squat'
  | 'rdl'
  | 'leg_press'
  | 'split_squat'
  | 'leg_curl'
  | 'calf_raise'
  | 'ohp'
  | 'lateral_raise'
  | 'face_pull'
  | 'rear_delt'
  | 'bicep_curl'
  | 'incline_curl'
  | 'tricep_pushdown'
  | 'overhead_ext'
  | 'hanging_leg'
  | 'cable_crunch'
  | 'kettlebell_cp';

const PATTERN_IMAGE_SRC: Record<MovementPattern, string> = {
  bench_press: '/src/assets/images/exercises/ex_bench_press.jpg',
  incline_db: '/src/assets/images/exercises/ex_incline_db.jpg',
  cable_fly: '/src/assets/images/exercises/ex_cable_fly.jpg',
  dip: '/src/assets/images/exercises/ex_weighted_dip.jpg',
  deadlift: '/src/assets/images/exercises/ex_deadlift.jpg',
  pullup: '/src/assets/images/exercises/ex_pullup.jpg',
  barbell_row: '/src/assets/images/exercises/ex_barbell_row.jpg',
  lat_pulldown: '/src/assets/images/exercises/ex_pullup.jpg',
  chest_row: '/src/assets/images/exercises/ex_chest_row.jpg',
  back_squat: '/src/assets/images/exercises/ex_back_squat.jpg',
  rdl: '/src/assets/images/exercises/ex_rdl.jpg',
  leg_press: '/src/assets/images/exercises/ex_leg_press.jpg',
  split_squat: '/src/assets/images/exercises/ex_bulgarian.jpg',
  leg_curl: '/src/assets/images/exercises/ex_leg_curl.jpg',
  calf_raise: '/src/assets/images/exercises/ex_calf_raise.jpg',
  ohp: '/src/assets/images/exercises/ex_ohp.jpg',
  lateral_raise: '/src/assets/images/exercises/ex_db_lat_raise.jpg',
  face_pull: '/src/assets/images/exercises/ex_face_pull.jpg',
  rear_delt: '/src/assets/images/exercises/ex_rear_delt.jpg',
  bicep_curl: '/src/assets/images/exercises/ex_barbell_curl.jpg',
  incline_curl: '/src/assets/images/exercises/ex_incline_curl.jpg',
  tricep_pushdown: '/src/assets/images/exercises/ex_tricep_pushdown.jpg',
  overhead_ext: '/src/assets/images/exercises/ex_tricep_pushdown.jpg',
  hanging_leg: '/src/assets/images/exercises/ex_hanging_leg.jpg',
  cable_crunch: '/src/assets/images/exercises/ex_cable_crunch.jpg',
  kettlebell_cp: '/src/assets/images/exercises/ex_clean_press.jpg',
};

const GUIDE_BY_ID: Record<string, ExerciseFormGuideDetails> = {
  ex_bench_press: {
    pattern: 'bench_press',
    setup: 'Lie flat with eyes under bar, retract shoulder blades, plant feet firmly.',
    execution: 'Lower bar under control to lower chest (~45° elbows), then press to lockout.',
  },
  ex_incline_db: {
    pattern: 'incline_db',
    setup: 'Set bench to 30°–35°, stack dumbbells over shoulders, brace upper back.',
    execution: 'Lower for a 2s stretch beside upper chest, then press smoothly inward.',
  },
  ex_cable_fly: {
    pattern: 'cable_fly',
    setup: 'Bench between chest-height pulleys, grab handles with soft elbow bend.',
    execution: 'Sweep wide for a full chest stretch, then hug hands together at sternum.',
  },
  ex_weighted_dip: {
    pattern: 'dip',
    setup: 'Grip parallel bars locked out, depress shoulders, lean torso ~15° forward.',
    execution: 'Lower until upper arms hit parallel, then push strongly without shrugging.',
  },
  ex_deadlift: {
    pattern: 'deadlift',
    setup: 'Bar over midfoot, hip-width stance, pull slack out, brace lats tight.',
    execution: 'Drive floor away with legs keeping bar on shins until hips lock upright.',
  },
  ex_pullup: {
    pattern: 'pullup',
    setup: 'Hang just wider than shoulders with ribs tucked down and legs steady.',
    execution: 'Depress shoulder blades first, then drive elbows down until chest meets bar.',
  },
  ex_barbell_row: {
    pattern: 'barbell_row',
    setup: 'Hinge to ~45° with flat neutral spine and bar hanging beneath shoulders.',
    execution: 'Row bar into lower ribs, pause briefly squeezing upper back, lower smoothly.',
  },
  ex_lat_pulldown: {
    pattern: 'lat_pulldown',
    setup: 'Lock thighs under pad, grip neutral handle with arms stretched overhead.',
    execution: 'Drive elbows straight down toward hips keeping torso tall, control return.',
  },
  ex_chest_row: {
    pattern: 'chest_row',
    setup: 'Set chest pad securely and reach forward to let shoulder blades spread.',
    execution: 'Pull handles backward squeezing mid-back for 1s before full stretch.',
  },
  ex_back_squat: {
    pattern: 'back_squat',
    setup: 'Bar across upper traps, shoulder-width stance, 360° core brace.',
    execution: 'Sit hips down and back, knees over toes past parallel, drive straight up.',
  },
  ex_rdl: {
    pattern: 'rdl',
    setup: 'Hold bar at hips, soft 10° knee bend, pack lats and shoulders back.',
    execution: 'Push hips straight back keeping bar on thighs, then snap glutes forward.',
  },
  ex_leg_press: {
    pattern: 'leg_press',
    setup: 'Feet shoulder-width on sled, lower back and tailbone pinned flat to pad.',
    execution: 'Lower to deep knee bend without tailbone lifting, press through midfoot.',
  },
  ex_bulgarian: {
    pattern: 'split_squat',
    setup: 'Rest rear laces on bench behind you, hold dumbbells beside hips.',
    execution: 'Drop rear knee straight down with steady front shin, drive up via midfoot.',
  },
  ex_leg_curl: {
    pattern: 'leg_curl',
    setup: 'Align knees with machine pivot and secure lap pad tightly over thighs.',
    execution: 'Curl heels smoothly under seat, squeeze hamstrings, resist 2s back up.',
  },
  ex_calf_raise: {
    pattern: 'calf_raise',
    setup: 'Balls of feet on step edge, heels hanging free with legs straight.',
    execution: 'Pause 2s in deep stretch, then rise high onto big toes and squeeze.',
  },
  ex_ohp: {
    pattern: 'ohp',
    setup: 'Grip just outside shoulders, stack forearms vertically, squeeze glutes.',
    execution: 'Tuck chin slightly to clear bar path and press straight overhead.',
  },
  ex_db_lat_raise: {
    pattern: 'lateral_raise',
    setup: 'Stand tall holding dumbbells slightly forward of hips, soft elbows.',
    execution: 'Raise weights ~30° forward in scapular plane, leading with elbows.',
  },
  ex_face_pull: {
    pattern: 'face_pull',
    setup: 'Set rope pulley near eye level, grip with thumbs back, step back taut.',
    execution: 'Pull rope toward forehead rotating wrists outward with high elbows.',
  },
  ex_rear_delt: {
    pattern: 'rear_delt',
    setup: 'Sit facing chest pad, set handles at shoulder height, soft elbow bend.',
    execution: 'Sweep arms backward horizontally focusing on rear delts, not traps.',
  },
  ex_barbell_curl: {
    pattern: 'bicep_curl',
    setup: 'Hold EZ-bar at thighs with palms up and elbows pinned against ribs.',
    execution: 'Curl forearms smoothly to shoulders without swinging torso, lower fully.',
  },
  ex_incline_curl: {
    pattern: 'incline_curl',
    setup: 'Lean back on 45° bench letting arms hang straight behind shoulders.',
    execution: 'Keep upper arms pointing down while curling dumbbells to shoulder height.',
  },
  ex_tricep_pushdown: {
    pattern: 'tricep_pushdown',
    setup: 'Stand at high pulley, pin elbows beside ribs, grip rope neutrally.',
    execution: 'Press forearms straight down and split rope at lockout without shoulder swing.',
  },
  ex_skullcrusher: {
    pattern: 'overhead_ext',
    setup: 'Lie on bench holding EZ-bar overhead angled slightly back past crown.',
    execution: 'Bend only elbows to lower bar behind head for a stretch, then extend up.',
  },
  ex_hanging_leg: {
    pattern: 'hanging_leg',
    setup: 'Hang steadily from bar with lats lightly active to stop body sway.',
    execution: 'Curl pelvis upward toward ribs lifting knees or legs high, lower slowly.',
  },
  ex_cable_crunch: {
    pattern: 'cable_crunch',
    setup: 'Kneel below high rope pulley holding ends beside temples, hips stacked.',
    execution: 'Curl ribcage down toward pelvis flexing upper spine without hip hinge.',
  },
  ex_clean_press: {
    pattern: 'kettlebell_cp',
    setup: 'Stand over kettlebell shoulder-width, hinge hips back, grip cleanly.',
    execution: 'Snap hips tall to rack bell softly at forearm, then punch overhead.',
  },
};

function resolvePattern(ex: ExerciseItem): MovementPattern {
  if (GUIDE_BY_ID[ex.id]) return GUIDE_BY_ID[ex.id].pattern;
  const n = ex.name.toLowerCase();
  if (n.includes('incline') && n.includes('curl')) return 'incline_curl';
  if (n.includes('incline')) return 'incline_db';
  if (n.includes('bench') || (ex.muscleGroup === 'Chest' && n.includes('press'))) return 'bench_press';
  if (n.includes('fly') && ex.muscleGroup === 'Chest') return 'cable_fly';
  if (n.includes('dip')) return 'dip';
  if (n.includes('romanian') || n.includes('rdl')) return 'rdl';
  if (n.includes('deadlift')) return 'deadlift';
  if (n.includes('pull-up') || n.includes('pullup') || n.includes('chin')) return 'pullup';
  if (n.includes('pulldown')) return 'lat_pulldown';
  if (n.includes('chest-supported') || n.includes('t-bar')) return 'chest_row';
  if (n.includes('row')) return 'barbell_row';
  if (n.includes('leg press')) return 'leg_press';
  if (n.includes('split') || n.includes('lunge') || n.includes('bulgarian')) return 'split_squat';
  if (n.includes('leg curl') || n.includes('hamstring curl')) return 'leg_curl';
  if (n.includes('calf')) return 'calf_raise';
  if (n.includes('squat')) return 'back_squat';
  if (n.includes('face pull')) return 'face_pull';
  if (n.includes('rear') || n.includes('reverse')) return 'rear_delt';
  if (n.includes('lateral')) return 'lateral_raise';
  if (n.includes('overhead press') || n.includes('shoulder press')) return 'ohp';
  if (n.includes('pushdown')) return 'tricep_pushdown';
  if (n.includes('extension') || n.includes('skull')) return 'overhead_ext';
  if (n.includes('curl')) return 'bicep_curl';
  if (n.includes('leg raise') || n.includes('hanging')) return 'hanging_leg';
  if (n.includes('crunch')) return 'cable_crunch';
  if (n.includes('kettlebell') || n.includes('clean')) return 'kettlebell_cp';

  switch (ex.muscleGroup) {
    case 'Chest':
      return 'bench_press';
    case 'Back':
      return 'barbell_row';
    case 'Legs':
      return 'back_squat';
    case 'Shoulders':
      return 'ohp';
    case 'Arms':
      return 'bicep_curl';
    case 'Core':
      return 'hanging_leg';
    default:
      return 'kettlebell_cp';
  }
}

export function getExerciseFormGuide(ex: ExerciseItem): ExerciseFormGuideDetails {
  if (GUIDE_BY_ID[ex.id]) return GUIDE_BY_ID[ex.id];
  return {
    pattern: resolvePattern(ex),
    setup: `Set up your ${ex.equipment.toLowerCase()} safely with a braced core and balanced stance.`,
    execution:
      ex.cues?.trim() ||
      `Move smoothly through a full range of motion targeting ${ex.muscleGroup.toLowerCase()}.`,
  };
}

export const ExerciseFormImage: React.FC<{
  exercise: ExerciseItem;
  className?: string;
}> = ({ exercise, className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const pattern = resolvePattern(exercise);
  const src = PATTERN_IMAGE_SRC[pattern];
  const altText = `Anatomical form demonstration for ${exercise.name} targeting ${exercise.muscleGroup}`;

  useEffect(() => {
    setImgFailed(false);
  }, [exercise.id, src]);

  if (imgFailed) {
    return (
      <div
        role="img"
        aria-label={altText}
        className={`aspect-[4/3] w-full rounded-xl border border-dashed border-[#261A66]/20 bg-[#F7F6FC] p-4 flex flex-col items-center justify-center text-center gap-1 ${className}`}
      >
        <p className="text-xs font-semibold text-[#261A66]">{exercise.name}</p>
        <p className="text-[11px] text-[#5B528C]">
          {exercise.muscleGroup} · {exercise.equipment}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#261A66]/[0.12] bg-white p-1.5 flex items-center justify-center ${className}`}
    >
      <img
        src={src}
        alt={altText}
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-contain bg-white select-none"
      />
    </div>
  );
};

interface ExerciseHowToModalProps {
  exercise: ExerciseItem | null;
  onClose: () => void;
  labels: {
    setupLabel: string;
    executionLabel: string;
    cuesLabel: string;
    referenceSheetLabel?: string;
    closeGuide: string;
  };
}

export const ExerciseHowToModal: React.FC<ExerciseHowToModalProps> = ({
  exercise,
  onClose,
  labels,
}) => {
  useEffect(() => {
    if (!exercise) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [exercise, onClose]);

  if (!exercise || typeof document === 'undefined') return null;

  const guide = getExerciseFormGuide(exercise);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-howto-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#181042]/50 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-3xl border border-[#261A66]/[0.14] bg-white p-4 sm:p-6 shadow-2xl space-y-2.5 sm:space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Compact Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#261A66]/[0.1] pb-2.5 sm:pb-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#C84608]">
              {exercise.muscleGroup} · {exercise.equipment}
            </p>
            <h2
              id="exercise-howto-title"
              className="text-lg sm:text-xl font-display font-bold text-[#261A66] leading-tight truncate"
            >
              {exercise.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-[#261A66]/15 bg-[#F7F6FC] text-xs font-semibold text-[#261A66] hover:bg-[#ECEAF7] transition-colors cursor-pointer shrink-0"
          >
            {labels.closeGuide}
          </button>
        </div>

        {/* Immediate Key Form Cues right at top — zero scrolling required */}
        {exercise.cues && (
          <div className="rounded-2xl border border-[#EF5F18]/25 bg-[#FFF7F3] px-3.5 py-2 sm:py-2.5 space-y-0.5">
            <p className="text-[11px] font-semibold text-[#C84608]">{labels.cuesLabel}</p>
            <p className="text-xs font-medium text-[#261A66] leading-snug">{exercise.cues}</p>
          </div>
        )}

        {/* Realistic Anatomical Form Visual + Setup & Execution */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-4 items-center">
          <div className="md:col-span-6">
            <ExerciseFormImage
              exercise={exercise}
              className="max-h-[178px] md:max-h-none mx-auto"
            />
          </div>

          <div className="md:col-span-6 grid grid-cols-1 gap-2 sm:gap-3">
            <div className="rounded-2xl border border-[#261A66]/[0.1] bg-[#F7F6FC] p-3 space-y-0.5">
              <p className="text-[11px] font-semibold text-[#C84608]">{labels.setupLabel}</p>
              <p className="text-xs text-[#261A66] leading-snug">{guide.setup}</p>
            </div>
            <div className="rounded-2xl border border-[#261A66]/[0.1] bg-[#F7F6FC] p-3 space-y-0.5">
              <p className="text-[11px] font-semibold text-[#C84608]">{labels.executionLabel}</p>
              <p className="text-xs text-[#261A66] leading-snug">{guide.execution}</p>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ExerciseFormImage;
