import { memo } from 'react';
import type { AvatarId } from '../../data/avatars';
import type { ToyId } from '../../data/bedtime';
import type { SleeperId } from '../../data/buddies';
import { Avatar } from '../Avatar';
import { Hat, Wizard } from '../wizard/Wizards';
import { Toy } from './BedtimeArt';
import { Arm, BuddyBody, BuddyDefs, BuddyHead, Lit } from './Buddies';

/** Somebody in bed: sitting up and waving, or fast asleep under the blanket. */

interface Bedding {
  wood: string;
  dark: string;
  blanket: string;
  fold: string;
  pattern: string;
}

/** 'child' is whoever is playing, as their own picture. */
type InBed = SleeperId | 'child';

const BEDDING: Record<InBed, Bedding> = {
  dog: { wood: '#c98a52', dark: '#9a6233', blanket: '#4f8fd0', fold: '#dcecfb', pattern: '#7db2e6' },
  cow: { wood: '#7fae8c', dark: '#588466', blanket: '#e88a9a', fold: '#fde6ea', pattern: '#f4adb9' },
  elephant: { wood: '#b58ac4', dark: '#8a619a', blanket: '#5bb5a2', fold: '#dcf5ef', pattern: '#8bd0c1' },
  cat: { wood: '#6fa3bd', dark: '#4c7c95', blanket: '#8b78d0', fold: '#e8e2fa', pattern: '#ab9be2' },
  duck: { wood: '#d98a7c', dark: '#ad6256', blanket: '#5aa9d6', fold: '#e2f3fc', pattern: '#fff2b0' },
  pip: { wood: '#a5794f', dark: '#785332', blanket: '#3f4fa8', fold: '#dfe3fb', pattern: '#ffd95e' },
  child: { wood: '#c9a27a', dark: '#9c7750', blanket: '#e39a4c', fold: '#fff0d6', pattern: '#ffe08a' },
};

const DOTS = [[-62, -24], [-34, -38], [-30, -10], [0, -26], [30, -38], [34, -10], [62, -24]];
const STAR = 'M0 -7L2 -2L7 -1.500L3 2L4.5 7L0 4.200L-4.5 7L-3 2L-7 -1.500L-2 -2Z';

interface Props {
  id: InBed;
  asleep: boolean;
  /** The blanket is still down at their feet. */
  open?: boolean;
  toy?: ToyId;
  avatar?: AvatarId;
}

const PYJAMAS = 'M0 -106C27 -106 41 -74 41 -45C41 -14 25 0 0 0C-25 0 -41 -14 -41 -45C-41 -74 -27 -106 0 -106Z';

export const Bed = memo(function Bed({ id, asleep, open = false, toy, avatar = 'bear' }: Props) {
  const b = BEDDING[id];
  return (
    <svg viewBox="-105 -212 210 226" preserveAspectRatio="xMidYMax meet" className={`bed${asleep ? ' asleep' : ''}${open ? ' open' : ''}`} aria-hidden="true">
      <BuddyDefs />
      <clipPath id={`bed-${id}`}>
        {/* Nothing shows under the bed. */}
        <rect x={-140} y={-300} width={280} height={304} />
      </clipPath>
      <ellipse cy={6} rx={98} ry={8} fill="#0b0d26" opacity={0.35} />
      <Lit d="M-90 0V-112Q-90 -150 -50 -152Q0 -172 50 -152Q90 -150 90 -112V0Z" fill={b.wood} />
      <path d="M-74 -10V-106Q-74 -134 -44 -136Q0 -152 44 -136Q74 -134 74 -106V-10Z" fill={b.dark} opacity={0.55} />
      <Lit d="M-62 -66C-74 -72 -74 -112 -60 -116C-30 -124 30 -124 60 -116C74 -112 74 -72 62 -66C30 -60 -30 -60 -62 -66Z" fill="#fffaf2" />
      {id === 'pip' && asleep && (
        <g transform="translate(84 -146) rotate(16) scale(0.4)">
          <Hat id="pip" />
        </g>
      )}
      <g clipPath={`url(#bed-${id})`}>
        <g className="bed-sleeper">
        {id === 'pip' ? (
          <g transform="scale(0.68)">
            <Wizard id="pip" mood={asleep ? 'sleep' : 'smile'} hat={!asleep} />
          </g>
        ) : id === 'child' ? (
          <>
            <Lit d={PYJAMAS} fill="#8fb7ee" />
            <path d="M0 -92V-6" stroke="#fff" strokeWidth={2.5} opacity={0.7} />
            <g transform="translate(-45 -178)">
              <g className="bed-head">
                <Avatar id={avatar} size={90} withBg={false} />
                {asleep && (
                  <g>
                    <path d="M8 45H82" stroke="#4c5ba8" strokeWidth={4} />
                    <path d="M17 36Q45 29 73 36Q78 56 59 58Q49 58 45 50Q41 58 31 58Q12 56 17 36Z" fill="#6f7fd0" />
                    <path d="M24 45q6 5 12 0M54 45q6 5 12 0" stroke="#fff" strokeWidth={2.6} fill="none" strokeLinecap="round" />
                  </g>
                )}
              </g>
            </g>
          </>
        ) : (
          <>
            <g transform="translate(0 4) scale(0.9)">
              <BuddyBody id={id} />
            </g>
            {!asleep && (
              <g className="bed-wave">
                <Arm id={id} d="M34 -80Q58 -80 66 -106" hand={[66, -108]} />
              </g>
            )}
            <g transform="translate(0 -128) scale(0.92)">
              <g className="bed-head">
                <BuddyHead id={id} asleep={asleep} />
              </g>
            </g>
          </>
        )}
        {toy && (
          <g className="bed-toy" transform="translate(-60 -88) rotate(-10) scale(0.9)">
            <g>
              <Toy id={toy} />
            </g>
          </g>
        )}
      </g>
      <g className="bed-blanket">
        <Lit d="M-86 -52Q0 -66 86 -52L92 34H-92Z" fill={b.blanket} />
        <g fill={b.pattern}>
          {DOTS.map(([x, y]) =>
            id === 'pip' || id === 'duck' || id === 'child' ? (
              <path key={x + y} d={STAR} transform={`translate(${x} ${y}) scale(1.3)`} />
            ) : (
              <circle key={x + y} cx={x} cy={y} r={5.5} />
            ),
          )}
        </g>
        <Lit d="M-88 -58Q0 -74 88 -58L87 -40Q0 -56 -87 -40Z" fill={b.fold} />
      </g>
      </g>
      <Lit d="M-96 -8Q0 -20 96 -8V12H-96Z" fill={b.wood} />
      <Lit d="M-100 -26a8 8 0 0 1 16 0V14H-100ZM84 -26a8 8 0 0 1 16 0V14H84Z" fill={b.wood} />
      {asleep && (
        <g className="bed-zzz" fill="#dfe6ff" fontWeight={700}>
          <text x={40} y={-128} fontSize={20}>z</text>
          <text x={56} y={-146} fontSize={27}>z</text>
          <text x={75} y={-168} fontSize={35}>z</text>
        </g>
      )}
    </svg>
  );
});
