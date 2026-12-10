import React, { useState } from 'react';
import { MaloxieButton } from './MaloxieButton';

export type VisualGuideIllustration =
  | 'rpe'
  | 'deload'
  | 'volume-e1rm'
  | 'body-measurements'
  | 'goals-splits'
  | 'ai-push';

interface VisualGuideCardProps {
  illustration: VisualGuideIllustration;
  kicker?: string;
  title: string;
  description: string;
  steps?: string[];
  collapsible?: boolean;
  defaultOpen?: boolean;
  toggleShowLabel?: string;
  toggleHideLabel?: string;
  labels?: {
    rpeLight?: string;
    rpeModerate?: string;
    rpeOptimal?: string;
    rpeHeavy?: string;
    rpeMax?: string;
    rpeRirUnit?: string;
    weekLabel?: string;
    deloadLabel?: string;
    overloadLabel?: string;
    recoveryLabel?: string;
  };
  className?: string;
}

const IMAGE_SOURCES: Partial<Record<VisualGuideIllustration, { src: string; alt: string; aspect: string }>> = {
  'volume-e1rm': {
    src: '/src/assets/images/guide_set_volume_e1rm_1796924032800.jpg',
    alt: 'Visual diagram showing how Sets × Reps × Weight calculates training volume and Estimated 1RM',
    aspect: 'aspect-[16/9]',
  },
  'body-measurements': {
    src: '/src/assets/images/guide_body_measurements_1796924032087.jpg',
    alt: 'Anatomical tape measurement landmarks for Chest, Upper Arm, Waist, and Thigh',
    aspect: 'aspect-[4/3]',
  },
  'goals-splits': {
    src: '/src/assets/images/guide_goals_splits_1796924032842.jpg',
    alt: 'Training split diagram showing Push, Pull, and Lower Squat paths toward a target strength milestone',
    aspect: 'aspect-[4/3]',
  },
  'ai-push': {
    src: '/src/assets/images/guide_ai_push_coach_1796924033257.jpg',
    alt: 'Diagram showing workout logs feeding into the Maloxie AI orb and sending mobile push alerts',
    aspect: 'aspect-[4/3]',
  },
};

const RpeScaleSvgDiagram: React.FC<{ labels?: VisualGuideCardProps['labels'] }> = ({ labels }) => {
  const levels = [
    { rpe: '6', rir: '4+', desc: labels?.rpeLight || 'Warm-up / Deload', h: 34, fill: '#D5CEF2', text: '#261A66' },
    { rpe: '7', rir: '3', desc: labels?.rpeModerate || 'Moderate', h: 52, fill: '#ABA0DF', text: '#261A66' },
    { rpe: '8', rir: '2', desc: labels?.rpeOptimal || 'Target Working', h: 72, fill: '#F79D6E', text: '#261A66' },
    { rpe: '9', rir: '1', desc: labels?.rpeHeavy || 'Hard Top Set', h: 92, fill: '#EF5F18', text: '#FFFFFF' },
    { rpe: '10', rir: '0', desc: labels?.rpeMax || 'Max Effort', h: 112, fill: '#261A66', text: '#FFFFFF' },
  ];
  const rirLabel = labels?.rpeRirUnit || 'RIR';

  return (
    <svg
      viewBox="0 0 560 206"
      role="img"
      aria-label="RPE 6 to 10 effort and reps in reserve visual scale"
      className="w-full h-auto block bg-white rounded-xl border border-[#261A66]/[0.1]"
    >
      <line x1="28" y1="152" x2="532" y2="152" stroke="rgba(38,26,102,0.14)" strokeWidth="1.5" />
      {levels.map((lv, i) => {
        const x = 44 + i * 98;
        const barW = 78;
        const y = 152 - lv.h;
        return (
          <g key={lv.rpe}>
            <rect x={x} y={y} width={barW} height={lv.h} rx="10" fill={lv.fill} />
            <text
              x={x + barW / 2}
              y={y + Math.min(24, lv.h * 0.55)}
              textAnchor="middle"
              fill={lv.text}
              fontSize="14"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
            >
              RPE {lv.rpe}
            </text>
            <text
              x={x + barW / 2}
              y={170}
              textAnchor="middle"
              fill="#C84608"
              fontSize="11"
              fontWeight="600"
              fontFamily="IBM Plex Mono, monospace"
            >
              {lv.rir} {rirLabel}
            </text>
            <text
              x={x + barW / 2}
              y={187}
              textAnchor="middle"
              fill="#5B528C"
              fontSize="10.5"
              fontWeight="500"
              fontFamily="DM Sans, sans-serif"
            >
              {lv.desc}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

const DeloadWaveSvgDiagram: React.FC<{ labels?: VisualGuideCardProps['labels'] }> = ({ labels }) => {
  const wk = labels?.weekLabel || 'W';
  const overloadText = labels?.overloadLabel || 'Overload (+Weight / Sets)';
  const deloadText = labels?.deloadLabel || 'Deload (-40% Vol · RPE 6)';
  const recText = labels?.recoveryLabel || 'Supercompensation';

  return (
    <svg
      viewBox="0 0 560 198"
      role="img"
      aria-label="4-week progressive overload and restorative deload cycle chart"
      className="w-full h-auto block bg-white rounded-xl border border-[#261A66]/[0.1]"
    >
      <defs>
        <linearGradient id="maloxieDeloadWave" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#261A66" />
          <stop offset="68%" stopColor="#261A66" />
          <stop offset="100%" stopColor="#EF5F18" />
        </linearGradient>
      </defs>

      {[46, 86, 126].map((y) => (
        <line
          key={y}
          x1="36"
          y1={y}
          x2="524"
          y2={y}
          stroke="rgba(38,26,102,0.08)"
          strokeDasharray="4 4"
        />
      ))}

      {/* Highlighted Week 4 Deload Zone */}
      <rect x="336" y="24" width="106" height="122" rx="12" fill="rgba(239,95,24,0.08)" />
      <text
        x="389"
        y="40"
        textAnchor="middle"
        fill="#C84608"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="DM Sans, sans-serif"
      >
        {deloadText}
      </text>

      {/* Overload wave W1 -> W2 -> W3 -> W4 Deload -> Next Peak */}
      <path
        d="M 60 118 L 154 90 L 250 58 L 306 42 L 389 116 L 494 34"
        fill="none"
        stroke="url(#maloxieDeloadWave)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {[
        { x: 60, y: 118, tag: `${wk}1`, color: '#261A66' },
        { x: 154, y: 90, tag: `${wk}2`, color: '#261A66' },
        { x: 250, y: 58, tag: `${wk}3`, color: '#261A66' },
        { x: 389, y: 116, tag: `${wk}4`, color: '#EF5F18' },
        { x: 494, y: 34, tag: `${wk}5+`, color: '#EF5F18' },
      ].map((pt) => (
        <g key={pt.tag}>
          <circle cx={pt.x} cy={pt.y} r="6.5" fill="#FFFFFF" stroke={pt.color} strokeWidth="2.8" />
          <text
            x={pt.x}
            y="168"
            textAnchor="middle"
            fill={pt.color}
            fontSize="11.5"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            {pt.tag}
          </text>
        </g>
      ))}

      <text
        x="156"
        y="34"
        textAnchor="middle"
        fill="#261A66"
        fontSize="11"
        fontWeight="600"
        fontFamily="DM Sans, sans-serif"
      >
        {overloadText}
      </text>
      <text
        x="484"
        y="186"
        textAnchor="end"
        fill="#5B528C"
        fontSize="10.5"
        fontWeight="500"
        fontFamily="DM Sans, sans-serif"
      >
        {recText}
      </text>
    </svg>
  );
};

export const VisualGuideCard: React.FC<VisualGuideCardProps> = ({
  illustration,
  kicker,
  title,
  description,
  steps,
  collapsible = false,
  defaultOpen = true,
  toggleShowLabel = 'Show Visual Guide',
  toggleHideLabel = 'Hide Visual Guide',
  labels,
  className = '',
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const [imgFailed, setImgFailed] = useState(false);

  const imageMeta = IMAGE_SOURCES[illustration];

  return (
    <div
      className={`rounded-2xl border border-[#261A66]/[0.12] bg-[#F7F6FC] p-4 sm:p-5 space-y-3 ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          {kicker && (
            <p className="text-[11px] font-medium tracking-[0.06em] uppercase text-[#C84608]">
              {kicker}
            </p>
          )}
          <h3 className="text-sm sm:text-base font-display font-semibold text-[#261A66]">
            {title}
          </h3>
        </div>

        {collapsible && (
          <MaloxieButton
            variant="subtle"
            size="xs"
            onClick={() => setOpen((prev) => !prev)}
          >
            {open ? toggleHideLabel : toggleShowLabel}
          </MaloxieButton>
        )}
      </div>

      {open && (
        <div className="space-y-3">
          {illustration === 'rpe' && <RpeScaleSvgDiagram labels={labels} />}
          {illustration === 'deload' && <DeloadWaveSvgDiagram labels={labels} />}

          {imageMeta && !imgFailed && (
            <div
              className={`w-full overflow-hidden rounded-xl border border-[#261A66]/[0.1] bg-white ${imageMeta.aspect}`}
            >
              <img
                src={imageMeta.src}
                alt={imageMeta.alt}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-contain bg-white"
              />
            </div>
          )}

          {imageMeta && imgFailed && (
            <div className="w-full rounded-xl border border-dashed border-[#261A66]/20 bg-white p-6 text-center text-xs text-[#5B528C]">
              {imageMeta.alt}
            </div>
          )}

          <p className="text-xs text-[#5B528C] leading-relaxed">{description}</p>

          {steps && steps.length > 0 && (
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {steps.map((step, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 rounded-xl bg-white border border-[#261A66]/[0.08] px-3 py-2 text-[11px] text-[#261A66] leading-snug"
                >
                  <span className="font-mono font-semibold text-[#C84608] shrink-0">
                    {i + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default VisualGuideCard;
