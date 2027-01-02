import type { CSSProperties } from 'react';
import type { ThemeId } from '../data/themes';
import { useApp } from '../state/AppContext';
import { useFriendSlots } from './FloatingFriends';
import './themes.css';

const INK = '#2f2a3a';

const star = (fill: string) => <path d="M30 6L37 22L54 24L41 36L45 53L30 44L15 53L19 36L6 24L23 22Z" fill={fill} strokeLinejoin="round" stroke={fill} strokeWidth={4} />;

/** Each picture fills a 60 by 60 square. The first one stands for the theme in the chooser. */
const PICTURES: Record<ThemeId, JSX.Element[]> = {
  sunshine: [
    <>
      <path d="M30 3V11M30 49V57M3 30H11M49 30H57M11 11L17 17M43 43L49 49M49 11L43 17M17 43L11 49" stroke="#f5a623" strokeWidth={5} strokeLinecap="round" />
      <circle cx={30} cy={30} r={15} fill="#ffd23f" />
    </>,
  ],
  blossom: [
    <>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={30} cy={16} rx={9} ry={12} fill="#f590b5" transform={`rotate(${a} 30 30)`} />
      ))}
      <circle cx={30} cy={30} r={7} fill="#ffd966" />
    </>,
  ],
  ocean: [
    <>
      <path d="M42 30L56 18V42Z" fill="#2d7fc1" />
      <ellipse cx={27} cy={30} rx={21} ry={14} fill="#4aa3e0" />
      <path d="M24 17Q32 30 24 43" stroke="#fff" strokeWidth={4} fill="none" />
      <circle cx={15} cy={27} r={2.6} fill={INK} />
    </>,
  ],
  spooky: [
    <>
      <path d="M30 14Q29 5 36 5" stroke="#5f8f3a" strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={17} cy={34} rx={13} ry={17} fill="#e8751a" />
      <ellipse cx={43} cy={34} rx={13} ry={17} fill="#e8751a" />
      <ellipse cx={30} cy={34} rx={14} ry={19} fill="#ff9232" />
      <path d="M17 31L22 23L27 31ZM33 31L38 23L43 31ZM15 38Q30 42 45 38Q41 50 30 50Q19 50 15 38Z" fill="#4a2208" />
      <path d="M26 39.500H33V44H26Z" fill="#ff9232" />
    </>,
    <>
      <path d="M30 24Q24 12 16 14Q5 18 3 34Q10 28 15 33Q20 29 24 36Q28 33 30 42Q32 33 36 36Q40 29 45 33Q50 28 57 34Q55 18 44 14Q36 12 30 24Z" fill="#8f6ad4" />
      <circle cx={30} cy={25} r={8} fill="#8f6ad4" />
      <path d="M23 20L24 11L29 18ZM37 20L36 11L31 18Z" fill="#8f6ad4" />
      <circle cx={27} cy={24} r={2} fill="#ffd84d" />
      <circle cx={33} cy={24} r={2} fill="#ffd84d" />
    </>,
    <>
      <path d="M12 54V28Q12 6 30 6Q48 6 48 28V54Q44 48 39 54Q34 48 30 54Q26 48 21 54Q16 48 12 54Z" fill="#f4f0ff" />
      <ellipse cx={24} cy={25} rx={3} ry={4} fill={INK} />
      <ellipse cx={36} cy={25} rx={3} ry={4} fill={INK} />
      <path d="M24 34Q30 40 36 34" stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <circle cx={18} cy={32} r={3} fill="#ffb3c6" />
      <circle cx={42} cy={32} r={3} fill="#ffb3c6" />
    </>,
  ],
  space: [
    <>
      <path d="M22 40L13 54L25 48ZM38 40L47 54L35 48Z" fill="#e0523f" />
      <path d="M25 47H35L30 58Z" fill="#ffb02e" />
      <path d="M30 2Q43 16 41 36L38 48H22L19 36Q17 16 30 2Z" fill="#f3f5ff" />
      <path d="M30 2Q36 8 39 17H21Q24 8 30 2Z" fill="#e0523f" />
      <circle cx={30} cy={27} r={6.5} fill="#5bb8ff" stroke="#8b93b8" strokeWidth={2.5} />
    </>,
    <>
      <circle cx={30} cy={30} r={17} fill="#ffb168" />
      <path d="M14 25Q30 30 46 23M15 36Q30 41 45 35" stroke="#e98b3e" strokeWidth={4} fill="none" />
      <path d="M14 34Q0 42 5 45Q14 49 36 36Q59 22 55 17Q52 13 44 20" stroke="#c9a2ff" strokeWidth={4.5} fill="none" strokeLinecap="round" />
    </>,
    star('#ffe27a'),
    <>
      <circle cx={30} cy={30} r={18} fill="#8fd6c2" />
      <circle cx={23} cy={24} r={5} fill="#6dbba5" />
      <circle cx={38} cy={34} r={6} fill="#6dbba5" />
      <circle cx={25} cy={40} r={3} fill="#6dbba5" />
    </>,
  ],
  dino: [
    <>
      <path d="M4 44Q12 46 16 34Q20 24 32 25Q40 26 41 16Q41 6 50 6Q58 7 57 13Q56 17 50 17Q49 30 45 37V53H38V43H25V53H18V44Q11 52 4 44Z" fill="#59b15c" />
      <path d="M18 29L20 21L25 26L29 18L33 25Z" fill="#f2a53c" />
      <circle cx={50} cy={11} r={2} fill={INK} />
      <path d="M21 53V49M41 53V49" stroke="#3c8a44" strokeWidth={2} />
    </>,
    <>
      <path d="M30 5Q49 24 47 38Q45 55 30 55Q15 55 13 38Q11 24 30 5Z" fill="#fff6dd" />
      <circle cx={23} cy={27} r={4} fill="#7cc77f" />
      <circle cx={37} cy={33} r={5} fill="#7cc77f" />
      <circle cx={24} cy={43} r={4.5} fill="#7cc77f" />
    </>,
    <path d="M30 54Q17 54 18 41Q19 33 30 33Q41 33 42 41Q43 54 30 54ZM12 33Q5 24 9 15Q18 21 18 31ZM25 27Q21 14 30 5Q39 14 35 27ZM42 31Q42 21 51 15Q55 24 48 33Z" fill="#c79a5b" />,
    <>
      <path d="M8 52Q6 14 52 8Q54 50 18 46Z" fill="#6cbf6a" />
      <path d="M8 54Q20 32 42 18" stroke="#3c8a44" strokeWidth={3} fill="none" strokeLinecap="round" />
    </>,
  ],
  candy: [
    <>
      <path d="M30 34V57" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      <path d="M30 34V57" stroke="#e9c9dc" strokeWidth={2} strokeLinecap="round" />
      <circle cx={30} cy={22} r={18} fill="#ff7db3" />
      <path d="M30 22Q34 16 39 22Q39 32 29 32Q18 31 19 20Q21 9 33 10" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
    </>,
    <>
      <path d="M17 30L4 19V41ZM43 30L56 19V41Z" fill="#37c2a0" />
      <circle cx={30} cy={30} r={15} fill="#5fdcbc" />
      <path d="M22 18Q28 30 22 42M32 15.500Q39 30 32 44.5" stroke="#fff" strokeWidth={4} fill="none" />
    </>,
    <>
      <path d="M14 34H46L41 55H19Z" fill="#8f6fd6" />
      <path d="M23 35L25 54M37 35L35 54" stroke="#c3aef0" strokeWidth={3} />
      <path d="M10 34Q6 24 16 22Q18 11 30 11Q42 11 44 22Q54 24 50 34Z" fill="#ffc2dc" />
      <circle cx={30} cy={9} r={5.5} fill="#e0395f" />
      <path d="M20 26L23 23M31 20L35 21M39 28L42 26" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
    </>,
  ],
  rainbow: [
    <>
      {['#ff6b6b', '#ffb14a', '#ffe066', '#6fd08c', '#5aa9f5'].map((c, i) => (
        <path key={c} d={`M${5 + i * 4.5} 44A${25 - i * 4.5} ${25 - i * 4.5} 0 0 1 ${55 - i * 4.5} 44`} stroke={c} strokeWidth={4.8} fill="none" />
      ))}
      <path d="M2 48Q2 41 9 41Q13 35 19 40Q25 41 24 48ZM36 48Q35 41 41 40Q47 35 51 41Q58 41 58 48Z" fill="#fff" />
    </>,
    <path d="M10 44Q2 42 5 33Q8 27 15 28Q18 15 31 16Q42 17 44 27Q55 26 56 36Q56 44 48 44Z" fill="#fff" />,
    <path d="M30 52Q6 36 7 21Q9 9 20 9Q27 10 30 17Q33 10 40 9Q51 9 53 21Q54 36 30 52Z" fill="#ff8fb3" />,
    star('#ffd64d'),
  ],
  snowy: [
    <>
      <circle cx={30} cy={41} r={16} fill="#fff" stroke="#cfe3ee" strokeWidth={1.5} />
      <circle cx={30} cy={20} r={12} fill="#fff" stroke="#cfe3ee" strokeWidth={1.5} />
      <path d="M19 27Q30 34 41 27M37 29L40 41" stroke="#e0523f" strokeWidth={5} fill="none" strokeLinecap="round" />
      <circle cx={26} cy={18} r={1.8} fill={INK} />
      <circle cx={34} cy={18} r={1.8} fill={INK} />
      <path d="M30 21L40 23L30 25Z" fill="#ff9232" />
      <path d="M17 12H43M22 11V3H38V11Z" fill="#39506e" stroke="#39506e" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </>,
    <g stroke="#7cc4e6" strokeWidth={4} strokeLinecap="round" fill="none">
      {[0, 60, 120].map((a) => (
        <path key={a} d="M30 5V55M23 11L30 18L37 11M23 49L30 42L37 49" transform={`rotate(${a} 30 30)`} />
      ))}
    </g>,
    <>
      <path d="M17 42V22Q17 8 31 8Q45 8 45 22V42Z" fill="#ef6f7f" />
      <path d="M19 34Q5 32 8 23Q12 17 19 25Z" fill="#ef6f7f" />
      <path d="M15 46H47" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
      <path d="M31 16V30M25 19.500L37 26.500M37 19.500L25 26.5" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
    </>,
  ],
};

export const ThemePicture = ({ theme, n = 0 }: { theme: ThemeId; n?: number }) => (
  <svg viewBox="0 0 60 60" aria-hidden="true">
    {PICTURES[theme][n % PICTURES[theme].length]}
  </svg>
);

/** Around the edges, where the cards leave room: left and top in percent, size, tilt. */
const SPOTS = [
  [7, 17, 1.15, -10],
  [27, 12, 0.7, 8],
  [76, 14, 0.8, -6],
  [93, 21, 1.1, 10],
  [4, 47, 0.9, 8],
  [96, 52, 1, -8],
  [8, 78, 1.1, 6],
  [92, 82, 1.2, -6],
  [30, 95, 0.8, -8],
  [68, 95, 0.9, 8],
];

/** The pictures behind the home screen. The first three themes are plain colour. */
export function ThemeScene({ variant }: { variant: 'roam' | 'home' }) {
  const { profile } = useApp();
  const theme = profile?.theme ?? 'sunshine';
  // A floating friend takes the place of any picture near it.
  const friends = useFriendSlots(variant).slice(0, profile?.friends.length ?? 0);
  if (PICTURES[theme].length < 2) return null;
  return (
    <div className="theme-scene" aria-hidden="true">
      {SPOTS.map(([x, y, size, tilt], i) =>
        friends.some((f) => Math.abs(f.x - x) < 11 && Math.abs(f.y - y) < 14) ? null : (
          <span key={i} className={i === 1 || i === 2 ? 'by-name' : undefined} style={{ left: `${x}%`, top: `${y}%`, '--size': size, '--tilt': `${tilt}deg`, '--i': i } as CSSProperties}>
            <ThemePicture theme={theme} n={i} />
          </span>
        ),
      )}
    </div>
  );
}
