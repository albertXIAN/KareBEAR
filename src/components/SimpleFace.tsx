import React from 'react';
import { MoodKey } from '../utils/moodLog.ts';

/**
 * Simple drawn faces for the feelings check-in and log book: a round face,
 * two eyes and one mouth line. Colours come from the pastel palette.
 */

type Eyes = 'dot' | 'happy' | 'squeeze';

interface Expression {
  fill: string;
  eyes: Eyes;
  /** -1 = big frown, 0 = flat, 1 = big smile. */
  mouth: number;
  tear?: boolean;
}

const INK = '#2B3340';

const MOOD_FACES: Record<MoodKey, Expression> = {
  great: { fill: '#C9FDD9', eyes: 'happy', mouth: 1 },
  okay: { fill: '#E8FEEF', eyes: 'dot', mouth: 0.5 },
  meh: { fill: '#FFE4AE', eyes: 'dot', mouth: 0 },
  sad: { fill: '#F5CCFF', eyes: 'dot', mouth: -0.6, tear: true },
  hurting: { fill: '#FFB3B1', eyes: 'squeeze', mouth: -1 },
};

/** 0 = no hurt … 5 = biggest hurt. */
const HURT_LEVEL_FACES: Expression[] = [
  { fill: '#C9FDD9', eyes: 'happy', mouth: 1 },
  { fill: '#E8FEEF', eyes: 'dot', mouth: 0.5 },
  { fill: '#FFF4DD', eyes: 'dot', mouth: 0 },
  { fill: '#FFE4AE', eyes: 'dot', mouth: -0.4 },
  { fill: '#FFDFDE', eyes: 'squeeze', mouth: -0.8 },
  { fill: '#FFB3B1', eyes: 'squeeze', mouth: -1, tear: true },
];

const FaceSvg: React.FC<{ face: Expression; size: number; className?: string }> = ({ face, size, className }) => {
  // Mouth: a quadratic curve whose control point dips for a smile and rises for a frown.
  const mouthY = face.mouth >= 0 ? 33 : 36;
  const curve = mouthY + face.mouth * 8;
  const halfWidth = 7 + Math.abs(face.mouth) * 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 50 50"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="25" cy="25" r="22" fill={face.fill} stroke={INK} strokeWidth="2.5" />

      {face.eyes === 'dot' && (
        <>
          <circle cx="18" cy="21" r="2.6" fill={INK} />
          <circle cx="32" cy="21" r="2.6" fill={INK} />
        </>
      )}
      {face.eyes === 'happy' && (
        <g fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round">
          <path d="M14.5 22 Q18 17.5 21.5 22" />
          <path d="M28.5 22 Q32 17.5 35.5 22" />
        </g>
      )}
      {face.eyes === 'squeeze' && (
        <g fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 18.5 L20.5 21 L15 23.5" />
          <path d="M35 18.5 L29.5 21 L35 23.5" />
        </g>
      )}

      <path
        d={`M${25 - halfWidth} ${mouthY} Q25 ${curve} ${25 + halfWidth} ${mouthY}`}
        fill="none"
        stroke={INK}
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {face.tear && <path d="M33 26 Q30.5 30 33 31.5 Q35.5 30 33 26 Z" fill="#ABCAFF" stroke={INK} strokeWidth="1.2" />}
    </svg>
  );
};

export const MoodFace: React.FC<{ mood: MoodKey; size?: number; className?: string }> = ({
  mood,
  size = 40,
  className,
}) => <FaceSvg face={MOOD_FACES[mood]} size={size} className={className} />;

export const HurtFace: React.FC<{ level: number; size?: number; className?: string }> = ({
  level,
  size = 32,
  className,
}) => (
  <FaceSvg
    face={HURT_LEVEL_FACES[Math.max(0, Math.min(5, Math.round(level)))]}
    size={size}
    className={className}
  />
);

export const HURT_LEVELS = [0, 1, 2, 3, 4, 5] as const;
