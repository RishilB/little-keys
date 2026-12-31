import { memo, type ReactNode } from 'react';
import type { BuddyId } from '../../data/buddies';
import { Arm, BuddyBody, BuddyDefs, BuddyHead, Lit } from './Buddies';

/** Each animal with its instrument. Moving parts (`mu-…`) keep time in band.css. */

const Maraca = () => (
  <>
    <path d="M0 6V-22" stroke="#8a5530" strokeWidth={6} strokeLinecap="round" />
    <Lit d="M0 -20C-15 -22 -18 -52 0 -54C18 -52 15 -22 0 -20Z" fill="#ef4f6b" />
    <path d="M-13 -34Q0 -28 13 -34M-13 -42Q0 -37 13 -42" stroke="#ffe08a" strokeWidth={3.5} fill="none" />
  </>
);

const Stick = () => <path d="M0 0L6 -34" stroke="#f3d9a8" strokeWidth={5} strokeLinecap="round" />;

const PLAY: Record<BuddyId, { behind?: ReactNode; front: ReactNode }> = {
  dog: {
    behind: (
      <>
        <path d="M68 0V-92M58 0L68 -14L78 0" stroke="#8d93a8" strokeWidth={4} fill="none" strokeLinecap="round" />
        <g className="mu-cymbal" style={{ transformOrigin: '68px -92px' }}>
          <ellipse cx={68} cy={-92} rx={27} ry={6.5} fill="#f6c945" stroke="#c9942a" strokeWidth={2} />
          <ellipse cx={68} cy={-95} rx={7} ry={3} fill="#ffe28a" />
        </g>
      </>
    ),
    front: (
      <>
        <Lit d="M-86 -52H-38V-26Q-62 -18 -86 -26Z" fill="#3aa6b9" />
        <ellipse cx={-62} cy={-52} rx={24} ry={7} fill="#fffaf0" stroke="#d7dbe6" strokeWidth={3} />
        <path d="M-78 -22L-84 0M-46 -22L-40 0" stroke="#8d93a8" strokeWidth={4} strokeLinecap="round" />
        <g className="mu-drum">
          <circle cx={8} cy={-33} r={36} fill="#d63d55" />
          <circle cx={8} cy={-33} r={36} fill="url(#bd-light)" />
          <circle cx={8} cy={-33} r={29} fill="#fffaf0" />
          <path d="M8 -52L13.5 -40L27 -38.5L17 -29.5L20 -16L8 -23L-4 -16L-1 -29.5L-11 -38.5L2.5 -40Z" fill="#f6c945" />
        </g>
        <g className="mu-arm-a" style={{ transformOrigin: '-34px -94px' }}>
          <Arm id="dog" d="M-34 -94Q-58 -92 -54 -78" hand={[-54, -76]} />
          <g transform="translate(-54 -76) rotate(-150)"><Stick /></g>
        </g>
        <g className="mu-arm-b" style={{ transformOrigin: '34px -94px' }}>
          <Arm id="dog" d="M34 -94Q52 -96 50 -82" hand={[50, -82]} />
          <g transform="translate(50 -82) rotate(22)"><Stick /></g>
        </g>
      </>
    ),
  },
  cow: {
    front: (
      <>
        <g className="mu-bass" style={{ transformOrigin: '50px 0px' }}>
          <g transform="translate(50 -3) rotate(9)">
            <path d="M0 0V8" stroke="#5b341d" strokeWidth={5} strokeLinecap="round" />
            <rect x={-5} y={-168} width={10} height={84} rx={3} fill="#4a2917" />
            <path d="M-6 -168Q-9 -182 2 -182Q11 -180 6 -168Z" fill="#7b4525" />
            <path d="M-12 -174H12M-11 -167H11" stroke="#d9b36a" strokeWidth={4} strokeLinecap="round" />
            <Lit d="M0 -98C18 -98 27 -86 24 -72C22 -62 22 -58 28 -48C38 -28 30 0 0 0C-30 0 -38 -28 -28 -48C-22 -58 -22 -62 -24 -72C-27 -86 -18 -98 0 -98Z" fill="#c26a33" />
            <path d="M-14 -58q-6 10 0 20M14 -58q6 10 0 20" stroke="#4a2917" strokeWidth={3.4} fill="none" strokeLinecap="round" />
            <path d="M-10 -34H10" stroke="#f2d9a8" strokeWidth={5} strokeLinecap="round" />
            <path className="mu-strings" d="M-3 -166V-22M0 -166V-22M3 -166V-22" stroke="#f7ecd2" strokeWidth={1.1} />
          </g>
        </g>
        <g className="mu-arm-b" style={{ transformOrigin: '30px -92px' }}>
          <Arm id="cow" d="M32 -92Q52 -96 62 -112" hand={[64, -114]} />
        </g>
        <g className="mu-arm-a" style={{ transformOrigin: '-34px -88px' }}>
          <Arm id="cow" d="M-34 -88Q-26 -58 28 -56" hand={[32, -56]} />
        </g>
      </>
    ),
  },
  elephant: {
    front: (
      <>
        <Arm id="elephant" d="M-34 -90Q-56 -76 -44 -56" hand={[-42, -54]} />
        <Arm id="elephant" d="M36 -88Q52 -92 58 -108" hand={[60, -112]} />
      </>
    ),
  },
  cat: {
    front: (
      <>
        <path d="M-58 -34L-66 0M58 -34L66 0M-62 -14H62" stroke="#59607a" strokeWidth={5} strokeLinecap="round" />
        <path d="M-80 -62L-72 -76H72L80 -62Z" fill="#3b4260" />
        <path d="M-74 -63L-67 -74H67L74 -63Z" fill="#fffdf6" />
        <path d="M-50 -63l3 -11M-30 -63l2 -11M-10 -63l1 -11M10 -63l-1 -11M30 -63l-2 -11M50 -63l-3 -11" stroke="#b9bfd0" strokeWidth={1.5} />
        <Lit d="M-80 -62H80V-40Q80 -34 74 -34H-74Q-80 -34 -80 -40Z" fill="#5a6cf0" />
        {['#ffd84d', '#ff8fa3', '#7de0c0'].map((c, i) => (
          <circle key={c} cx={-20 + i * 20} cy={-48} r={5} fill={c} />
        ))}
        <g className="mu-arm-a"><Arm id="cat" d="M-36 -92Q-52 -84 -36 -72" hand={[-34, -70]} /></g>
        <g className="mu-arm-b"><Arm id="cat" d="M36 -92Q52 -84 36 -72" hand={[34, -70]} /></g>
      </>
    ),
  },
  duck: {
    front: (
      <>
        <g className="mu-arm-a" style={{ transformOrigin: '-36px -84px' }}>
          <g transform="translate(-68 -98) rotate(-18)"><Maraca /></g>
          <Arm id="duck" d="M-36 -84Q-56 -78 -68 -98" hand={[-68, -99]} />
        </g>
        <g className="mu-arm-b" style={{ transformOrigin: '36px -84px' }}>
          <g transform="translate(68 -98) rotate(18)"><Maraca /></g>
          <Arm id="duck" d="M36 -84Q56 -78 68 -98" hand={[68, -99]} />
        </g>
      </>
    ),
  },
  owl: {
    front: (
      <g className="mu-flute" style={{ transformOrigin: '0px -128px' }}>
        <g transform="translate(0 -127) rotate(5)">
          <rect x={-14} y={-5} width={100} height={10} rx={5} fill="#dfe5f2" stroke="#8f9ab5" strokeWidth={1.8} />
          <path d="M-8 -2H80" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
          {[24, 36, 48, 60, 72].map((x) => <circle key={x} cx={x} cy={0} r={2.7} fill="#66708c" />)}
        </g>
        <Arm id="owl" d="M-36 -84Q-34 -100 14 -112" hand={[18, -114]} />
        <Arm id="owl" d="M38 -84Q62 -90 58 -110" hand={[56, -112]} />
      </g>
    ),
  },
};

/** The trumpet sits at the end of the trunk, so it has to move with the head. */
const Trumpet = () => (
  <g transform="translate(38 18) rotate(-14)">
    <path d="M0 0H34C48 0 54 -6 60 -19V19C54 6 48 0 34 0" fill="#f6c945" stroke="#c9942a" strokeWidth={2.4} strokeLinejoin="round" />
    <rect x={10} y={-2} width={26} height={14} rx={7} fill="none" stroke="#e0ab2f" strokeWidth={4.5} />
    <path d="M17 -3V-13M23 -3V-13M29 -3V-13" stroke="#e0ab2f" strokeWidth={4} strokeLinecap="round" />
    <path d="M0 0H40" stroke="#ffe795" strokeWidth={2.4} strokeLinecap="round" />
    <ellipse cx={60} cy={0} rx={5} ry={19} fill="#a86f16" stroke="#ffe08a" strokeWidth={2.4} />
  </g>
);

export const Musician = memo(function Musician({ id }: { id: BuddyId }) {
  const { behind, front } = PLAY[id];
  return (
    <svg viewBox="-100 -214 200 226" preserveAspectRatio="xMidYMax meet" className={`musician mu-${id}`} aria-hidden="true">
      <BuddyDefs />
      <ellipse cy={2} rx={74} ry={9} fill="#1b0f1f" opacity={0.28} />
      {behind}
      <g className="mu-body">
        <BuddyBody id={id} />
        <g transform="translate(0 -148)">
          <g className="mu-head">
            <BuddyHead id={id} trumpeting={id === 'elephant'} />
            {id === 'elephant' && <Trumpet />}
          </g>
        </g>
        {front}
      </g>
    </svg>
  );
});
