import { CHARACTERS, type CharacterId, type FriendId } from '../data/friends';
import { Avatar, Cheeks, Eyes, INK, Lid, Smile } from './Avatar';

const Face = ({ y = 52, spread = 10 }: { y?: number; spread?: number }) => (
  <>
    <Eyes y={y} spread={spread} />
    <Smile y={y + 10} width={5} />
    {[-1, 1].map((side) => (
      <circle key={side} cx={50 + side * (spread + 7)} cy={y + 9} r={4.2} fill="#FF7F9A" opacity={0.5} />
    ))}
  </>
);

const both = (draw: (side: number) => JSX.Element) => [-1, 1].map((s) => <g key={s} transform={s < 0 ? undefined : 'translate(100 0) scale(-1 1)'}>{draw(s)}</g>);

const STAR = 'M50 12L61 37L88 40L68 58L74 85L50 71L26 85L32 58L12 40L39 37Z';

/** In a 100 by 100 square, drawn like the avatars. */
const ART: Record<CharacterId, JSX.Element> = {
  butterfly: (
    <>
      {both(() => (
        <>
          <ellipse cx={27} cy={36} rx={21} ry={20} fill="#9B7BE8" transform="rotate(20 27 36)" />
          <ellipse cx={31} cy={68} rx={16} ry={15} fill="#F58BB8" />
          <circle cx={25} cy={35} r={8} fill="#D9CBFF" />
          <circle cx={30} cy={69} r={6} fill="#FFD0E3" />
          <path d="M47 24Q42 10 34 11" stroke={INK} strokeWidth={2.5} fill="none" strokeLinecap="round" />
        </>
      ))}
      <rect x={39} y={22} width={22} height={64} rx={11} fill="#FFD25A" />
      <Eyes y={36} spread={5.5} />
      <Smile y={44} width={3.5} />
    </>
  ),
  bee: (
    <>
      {both(() => (
        <ellipse cx={26} cy={26} rx={14} ry={20} fill="#fff" stroke="#CFE3EE" strokeWidth={1.5} transform="rotate(-35 26 26)" />
      ))}
      <ellipse cx={50} cy={58} rx={33} ry={29} fill="#FFCB3D" />
      <path d="M26 78Q50 90 74 78L69 82Q50 92 31 82ZM19 69Q50 84 81 69L83 60Q50 74 17 60Z" fill="#4A3A2A" />
      <path d="M42 30Q40 17 32 16M58 30Q60 17 68 16" stroke="#4A3A2A" strokeWidth={3} fill="none" strokeLinecap="round" />
      <Face y={46} spread={11} />
    </>
  ),
  ladybird: (
    <>
      <circle cx={50} cy={30} r={20} fill="#3B3345" />
      <path d="M42 14Q38 5 31 7M58 14Q62 5 69 7" stroke="#3B3345" strokeWidth={3} fill="none" strokeLinecap="round" />
      <ellipse cx={50} cy={61} rx={35} ry={30} fill="#E8434E" />
      <path d="M50 75V91" stroke="#3B3345" strokeWidth={3} />
      {[[26, 52], [74, 52], [31, 76], [69, 76]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={5.5} fill="#3B3345" />
      ))}
      <Face y={54} spread={9} />
    </>
  ),
  snail: (
    <>
      <path d="M12 82Q10 70 20 70Q24 50 20 34Q24 24 34 30Q42 44 40 62L84 76Q92 84 82 86H18Q12 86 12 82Z" fill="#F2C48D" />
      <path d="M22 32L16 14M32 30L36 13" stroke="#F2C48D" strokeWidth={4.5} strokeLinecap="round" />
      <circle cx={16} cy={13} r={5} fill={INK} />
      <circle cx={36} cy={12} r={5} fill={INK} />
      <Lid x={16} y={13} r={5} fill="#F2C48D" />
      <Lid x={36} y={12} r={5} fill="#F2C48D" />
      <circle cx={61} cy={54} r={27} fill="#F08A7B" />
      <path d="M61 54Q66 48 70 55Q70 66 59 66Q47 64 48 51Q51 38 65 39Q80 42 79 58" stroke="#FFD9CF" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M21 50Q26 55 31 50" stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
    </>
  ),

  fish: (
    <>
      <path d="M72 52L95 32Q90 52 95 74Z" fill="#F57C2B" />
      <path d="M38 26Q52 8 66 28ZM42 78Q52 92 62 77Z" fill="#F57C2B" />
      <ellipse cx={45} cy={52} rx={37} ry={28} fill="#FF9A3D" />
      <path d="M59 27Q69 52 59 77L69 71Q77 52 69 33Z" fill="#fff" />
      <g transform="translate(-14 -3)">
        <Face y={50} spread={10} />
      </g>
    </>
  ),
  octopus: (
    <>
      {[18, 34, 50, 66, 82].map((x, i) => (
        <path key={x} d={`M${35 + i * 7.5} 62Q${x - 4} 74 ${x} 86`} stroke="#9A6BE0" strokeWidth={12} fill="none" strokeLinecap="round" />
      ))}
      <ellipse cx={50} cy={44} rx={32} ry={33} fill="#B184F0" />
      <ellipse cx={36} cy={24} rx={8} ry={5} fill="#CDAEFA" transform="rotate(-30 36 24)" />
      <Face y={46} spread={11} />
    </>
  ),
  crab: (
    <>
      {both(() => (
        <>
          <path d="M26 54L14 38" stroke="#E5533D" strokeWidth={7} strokeLinecap="round" />
          <path d="M16 40Q-2 32 8 14L15 25L25 15Q31 34 16 40Z" fill="#E5533D" />
          <path d="M24 70L8 74M28 78L14 86" stroke="#E5533D" strokeWidth={6} strokeLinecap="round" />
          <path d="M40 42V30" stroke="#E5533D" strokeWidth={5} />
        </>
      ))}
      <ellipse cx={50} cy={62} rx={33} ry={24} fill="#F26B52" />
      {[40, 60].map((x) => (
        <g key={x}>
          <circle cx={x} cy={29} r={8.5} fill="#fff" />
          <circle cx={x + 1} cy={30} r={4.4} fill={INK} />
          <Lid x={x} y={29} r={8.5} fill="#F26B52" />
        </g>
      ))}
      <path d="M38 62Q50 74 62 62" stroke={INK} strokeWidth={2.8} fill="none" strokeLinecap="round" />
    </>
  ),
  whale: (
    <>
      <path d="M44 26V16M44 18Q40 6 30 10M44 18Q48 6 58 10" stroke="#5CB8F0" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M78 54Q80 38 70 30Q84 28 86 38Q92 28 99 34Q96 50 88 58Z" fill="#3E7FD0" />
      <path d="M6 58Q8 28 44 28Q66 30 76 52L90 54Q86 86 48 86Q8 86 6 58Z" fill="#4E93E6" />
      <path d="M9 68Q30 78 62 72Q54 86 44 86Q16 86 9 68Z" fill="#DDEEFF" />
      <g transform="translate(-14 2)">
        <Face y={50} spread={13} />
      </g>
    </>
  ),
  turtle: (
    <>
      <ellipse cx={24} cy={80} rx={10} ry={8} fill="#7CCB6B" />
      <ellipse cx={62} cy={80} rx={10} ry={8} fill="#7CCB6B" />
      <circle cx={80} cy={48} r={17} fill="#7CCB6B" />
      <path d="M6 76Q6 30 42 30Q76 30 78 76Z" fill="#3E9A68" />
      <path d="M42 38L56 47V61L42 69L28 61V47Z" fill="#6CC48F" />
      <path d="M17 60L24 68V76M67 60L60 68V76" stroke="#6CC48F" strokeWidth={4} fill="none" />
      <path d="M4 76H80" stroke="#F2D28A" strokeWidth={7} strokeLinecap="round" />
      <g transform="translate(40 7) scale(0.8)">
        <Face y={48} spread={8} />
      </g>
    </>
  ),
  jellyfish: (
    <>
      {[26, 42, 58, 74].map((x, i) => (
        <path key={x} d={`M${x} 56Q${x + (i % 2 ? 9 : -9)} 66 ${x} 76T${x} 94`} stroke={i % 2 ? '#F7A8D0' : '#E07FB8'} strokeWidth={6} fill="none" strokeLinecap="round" />
      ))}
      <path d="M14 58Q14 10 50 10Q86 10 86 58Q80 66 74 58Q68 66 62 58Q56 66 50 58Q44 66 38 58Q32 66 26 58Q20 66 14 58Z" fill="#F58FC2" />
      <ellipse cx={34} cy={24} rx={8} ry={5} fill="#FFC4E0" transform="rotate(-35 34 24)" />
      <Face y={39} spread={11} />
    </>
  ),
  starfish: (
    <>
      <path d={STAR} fill="#FF8A5C" stroke="#FF8A5C" strokeWidth={14} strokeLinejoin="round" />
      {[[50, 17], [18, 43], [82, 43], [31, 79], [69, 79]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={3.5} fill="#FFC9A8" />
      ))}
      <Face y={48} spread={10} />
    </>
  ),
  puffer: (
    <>
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M45 20L50 6L55 20Z" fill="#37988B" transform={`rotate(${i * 30} 50 52)`} />
      ))}
      <path d="M12 42L2 52L12 62ZM88 42L98 52L88 62Z" fill="#37988B" />
      <circle cx={50} cy={52} r={35} fill="#62CBBB" />
      <path d="M19 66Q50 78 81 66Q72 87 50 87Q28 87 19 66Z" fill="#FFF6DD" />
      <Eyes y={46} spread={14} />
      <ellipse cx={50} cy={59} rx={6} ry={4.5} fill="#F08A7B" />
    </>
  ),

  ghost: (
    <>
      <path d="M17 86V46Q17 10 50 10Q83 10 83 46V86Q76 76 69 86Q62 94 56 84Q50 76 44 84Q38 94 31 86Q24 76 17 86Z" fill="#fff" />
      <Face y={44} spread={11} />
    </>
  ),
  pumpkin: (
    <>
      <path d="M50 26Q46 10 58 8" stroke="#5F9A3C" strokeWidth={8} fill="none" strokeLinecap="round" />
      {both(() => (
        <ellipse cx={30} cy={57} rx={23} ry={28} fill="#EE7A1E" />
      ))}
      <ellipse cx={50} cy={57} rx={22} ry={32} fill="#FF9736" />
      <Eyes y={50} spread={12} />
      <path d="M31 62Q50 72 69 62Q66 80 50 80Q34 80 31 62Z" fill="#5A2A0C" />
      <path d="M43 66.500H51V73H43Z" fill="#FF9736" />
    </>
  ),
  bat: (
    <>
      {both(() => (
        <path d="M44 48Q34 22 8 24Q-2 40 2 66Q12 56 20 66Q30 56 38 70Z" fill="#6A4BB0" />
      ))}
      <path d="M32 36L32 13L47 29ZM68 36L68 13L53 29Z" fill="#7F5DCB" stroke="#7F5DCB" strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={50} cy={54} rx={25} ry={29} fill="#7F5DCB" />
      <Face y={48} spread={10} />
      <path d="M44.5 62L46.5 67L48.5 62.800ZM51.5 62.800L53.5 67L55.5 62Z" fill="#fff" />
    </>
  ),
  blackcat: (
    <>
      <path d="M20 44L23 12L46 28ZM80 44L77 12L54 28Z" fill="#3A3350" stroke="#3A3350" strokeWidth={4} strokeLinejoin="round" />
      <path d="M27 34L28 21L38 28ZM73 34L72 21L62 28Z" fill="#9B7BE8" />
      <circle cx={50} cy={57} r={33} fill="#3A3350" />
      {[37, 63].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={51} rx={8} ry={9} fill="#C9F06B" />
          <ellipse cx={x} cy={51} rx={3.4} ry={7} fill={INK} />
          <circle cx={x + 1.5} cy={47.5} r={1.8} fill="#fff" />
          <Lid x={x} y={51} r={8} ry={9} fill="#3A3350" line="#C9F06B" />
        </g>
      ))}
      <ellipse cx={50} cy={63} rx={3.8} ry={2.8} fill="#F58FB0" />
      <path d="M50 65.500Q46 72 41 68M50 65.500Q54 72 59 68M20 62H32M80 62H68M21 70L32 67M79 70L68 67" stroke="#D9CFF0" strokeWidth={2} fill="none" strokeLinecap="round" />
    </>
  ),
  spider: (
    <>
      {both(() => (
        <path d="M30 46Q12 42 10 24M26 55Q8 54 2 42M26 64Q8 66 4 80M32 73Q18 78 16 92" stroke="#5B4491" strokeWidth={5} fill="none" strokeLinecap="round" />
      ))}
      <path d="M50 -4V28" stroke="#8C7ABF" strokeWidth={2.5} />
      <circle cx={50} cy={57} r={30} fill="#7458B8" />
      {[39, 61].map((x) => (
        <g key={x}>
          <circle cx={x} cy={51} r={9.5} fill="#fff" />
          <circle cx={x + 1} cy={52} r={4.8} fill={INK} />
          <Lid x={x} y={51} r={9.5} fill="#7458B8" line="#fff" />
        </g>
      ))}
      <path d="M40 68Q50 77 60 68" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />
    </>
  ),
  monster: (
    <>
      <path d="M30 26L22 8L40 19ZM70 26L78 8L60 19Z" fill="#FFE7A8" stroke="#FFE7A8" strokeWidth={3} strokeLinejoin="round" />
      <path d="M14 86Q10 18 50 16Q90 18 86 86L76 78L67 88L58 79L50 89L42 79L33 88L24 78Z" fill="#4FC3A1" />
      <circle cx={50} cy={42} r={16} fill="#fff" />
      <circle cx={51} cy={43} r={8} fill={INK} />
      <circle cx={54} cy={39.5} r={2.8} fill="#fff" />
      <Lid x={50} y={42} r={16} fill="#3FAE8F" />
      <path d="M33 64Q50 78 67 64Z" fill="#2A6B58" />
      <path d="M40 64.500H47V70ZM53 64.500H60L56 70Z" fill="#fff" />
    </>
  ),
  witch: (
    <>
      <path d="M22 50Q14 76 22 88H38V50ZM78 50Q86 76 78 88H62V50Z" fill="#E8663A" />
      <circle cx={50} cy={62} r={25} fill="#FFD9BC" />
      <path d="M25 56Q34 44 50 46Q66 44 75 56Q70 36 50 36Q30 36 25 56Z" fill="#E8663A" />
      <ellipse cx={50} cy={40} rx={43} ry={9} fill="#5A3D9E" />
      <path d="M26 38Q36 20 42 4Q54 2 66 12L58 14Q68 26 74 38Q50 46 26 38Z" fill="#6E4DB8" />
      <path d="M28 34Q50 43 72 34L74 39Q50 48 26 39Z" fill="#FFB02E" />
      <Face y={60} spread={9} />
    </>
  ),
  mummy: (
    <>
      <circle cx={50} cy={52} r={38} fill="#F6F0E2" />
      <path d="M15 38Q40 28 82 30M20 28Q50 18 72 21M12 68Q50 74 87 64M18 78Q50 88 80 76M30 88Q50 92 66 87" stroke="#D5C9AE" strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <path d="M14 42Q50 36 86 42V62Q50 56 14 62Z" fill="#6B5A8C" />
      {[38, 62].map((x) => (
        <g key={x}>
          <circle cx={x} cy={49} r={7.5} fill="#fff" />
          <circle cx={x + 1} cy={49.5} r={4} fill={INK} />
          <Lid x={x} y={49} r={7.5} fill="#6B5A8C" line="#fff" />
        </g>
      ))}
      <path d="M43 67.500Q50 73 57 67.5" stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <path d="M84 34Q96 32 97 46" stroke="#F6F0E2" strokeWidth={6} fill="none" strokeLinecap="round" />
    </>
  ),

  astronaut: (
    <>
      <path d="M50 12V3" stroke="#E8434E" strokeWidth={4} strokeLinecap="round" />
      <rect x={7} y={42} width={12} height={24} rx={6} fill="#E8434E" />
      <rect x={81} y={42} width={12} height={24} rx={6} fill="#E8434E" />
      <circle cx={50} cy={51} r={39} fill="#F4F6FF" />
      <circle cx={50} cy={53} r={29} fill="#2F3A78" />
      <circle cx={50} cy={55} r={24} fill="#FFDCC0" />
      <path d="M27 49Q36 30 54 33Q70 34 73 49Q60 46 54 38Q44 48 27 49Z" fill="#7A4A2A" />
      <Face y={55} spread={8.5} />
      <path d="M28 38Q33 30 41 27" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
    </>
  ),
  alien: (
    <>
      <path d="M36 24Q32 10 22 10M64 24Q68 10 78 10" stroke="#57B85A" strokeWidth={4} fill="none" />
      <circle cx={21} cy={10} r={6} fill="#FFD25A" />
      <circle cx={79} cy={10} r={6} fill="#FFD25A" />
      <path d="M50 92Q12 76 14 46Q18 20 50 20Q82 20 86 46Q88 76 50 92Z" fill="#7BD67E" />
      {both(() => (
        <>
          <ellipse cx={34} cy={51} rx={10} ry={14} fill={INK} transform="rotate(-18 34 51)" />
          <circle cx={31} cy={45} r={3.6} fill="#fff" />
          <Lid x={34} y={51} r={12} ry={14} fill="#7BD67E" />
        </>
      ))}
      <path d="M42 73Q50 80 58 73" stroke={INK} strokeWidth={2.8} fill="none" strokeLinecap="round" />
    </>
  ),
  rocket: (
    <>
      <path d="M38 78H62L50 99Z" fill="#FFB02E" />
      <path d="M44 78H56L50 90Z" fill="#FFE27A" />
      <path d="M30 54L13 76L32 74ZM70 54L87 76L68 74Z" fill="#E8434E" />
      <path d="M50 3Q76 26 71 62L66 80H34L29 62Q24 26 50 3Z" fill="#F4F6FF" stroke="#D5DAF0" strokeWidth={1.5} />
      <path d="M50 3Q62 13 68 28H32Q38 13 50 3Z" fill="#E8434E" />
      <Face y={48} spread={9} />
    </>
  ),
  robot: (
    <>
      <path d="M50 22V10" stroke="#7E8CB5" strokeWidth={4} />
      <circle cx={50} cy={9} r={6} fill="#E8434E" />
      <rect x={4} y={44} width={12} height={22} rx={5} fill="#7E8CB5" />
      <rect x={84} y={44} width={12} height={22} rx={5} fill="#7E8CB5" />
      <rect x={13} y={22} width={74} height={66} rx={18} fill="#A9B8E0" />
      <rect x={21} y={32} width={58} height={32} rx={14} fill="#2F3A78" />
      {[37, 63].map((x) => (
        <g key={x}>
          <circle cx={x} cy={48} r={7.5} fill="#7CF0E0" />
          <Lid x={x} y={48} r={7.5} fill="#2F3A78" line="#7CF0E0" />
        </g>
      ))}
      <rect x={33} y={70} width={34} height={10} rx={5} fill="#fff" />
      <path d="M41.5 70V80M50 70V80M58.5 70V80" stroke="#7E8CB5" strokeWidth={2} />
    </>
  ),
  planet: (
    <>
      <circle cx={50} cy={50} r={33} fill="#FFB168" />
      <path d="M20 37Q50 46 79 34M22 66Q50 74 77 65" stroke="#F08F3E" strokeWidth={6} fill="none" />
      <path d="M19 56Q-4 72 6 77Q24 82 62 62Q100 40 95 29Q90 23 77 32" stroke="#D2B5FF" strokeWidth={7} fill="none" strokeLinecap="round" />
      <Face y={44} spread={10} />
    </>
  ),
  star: (
    <>
      <path d={STAR} fill="#FFD84D" stroke="#FFD84D" strokeWidth={12} strokeLinejoin="round" />
      <Face y={47} spread={9.5} />
    </>
  ),
  moon: (
    <>
      <circle cx={50} cy={50} r={38} fill="#FFF0B8" />
      <circle cx={25} cy={36} r={6} fill="#F0D98A" />
      <circle cx={74} cy={28} r={5} fill="#F0D98A" />
      <circle cx={76} cy={70} r={7} fill="#F0D98A" />
      <circle cx={36} cy={79} r={4} fill="#F0D98A" />
      <Face y={48} spread={11} />
    </>
  ),
  ufo: (
    <>
      <path d="M32 72L22 94M50 76V97M68 72L78 94" stroke="#FFE27A" strokeWidth={6} strokeLinecap="round" />
      <path d="M22 52Q22 14 50 14Q78 14 78 52Z" fill="#CDEBFF" />
      <path d="M33 54Q31 28 50 28Q69 28 67 54Z" fill="#7BD67E" />
      <Eyes y={40} spread={7} />
      <Smile y={47} width={3.5} />
      <ellipse cx={50} cy={60} rx={45} ry={16} fill="#8C7BE0" />
      <ellipse cx={50} cy={55} rx={34} ry={7} fill="#B3A5F2" />
      {[18, 39, 61, 82].map((x, i) => (
        <circle key={x} cx={x} cy={i % 3 ? 69 : 62} r={4} fill="#FFD84D" />
      ))}
    </>
  ),

  trex: (
    <>
      <path d="M84 92Q98 74 90 54L72 66Z" fill="#55B06A" />
      <path d="M28 92Q24 62 40 54H70Q84 66 80 92Z" fill="#63C27A" />
      <path d="M8 40Q8 12 44 10Q78 10 78 40Q78 64 52 64H20Q8 62 8 40Z" fill="#63C27A" />
      <path d="M12 46Q34 54 58 46Q56 58 46 58H22Q14 56 12 46Z" fill="#8A2F3E" />
      <path d="M18 48L22 54L27 49.500L32 55L37 50L42 54.500L48 48.500Z" fill="#fff" />
      <path d="M44 92Q42 74 52 70Q64 74 62 92Z" fill="#D8F2C0" />
      <path d="M34 74L24 76M34 82L26 86" stroke="#55B06A" strokeWidth={6} strokeLinecap="round" />
      {[30, 54].map((x) => (
        <g key={x}>
          <circle cx={x} cy={27} r={8} fill="#fff" />
          <circle cx={x - 1} cy={28} r={4.2} fill={INK} />
          <Lid x={x} y={27} r={8} fill="#6CC47F" />
        </g>
      ))}
    </>
  ),
  longneck: (
    <>
      <path d="M78 76Q94 76 97 58" stroke="#5B9FE0" strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d="M40 76V92M74 76V92" stroke="#4A8BCB" strokeWidth={13} strokeLinecap="round" />
      <ellipse cx={57} cy={70} rx={30} ry={20} fill="#6DB1F0" />
      <path d="M36 70Q28 50 32 30" stroke="#6DB1F0" strokeWidth={20} fill="none" strokeLinecap="round" />
      <ellipse cx={30} cy={25} rx={25} ry={18} fill="#6DB1F0" />
      <circle cx={52} cy={62} r={4} fill="#4A8BCB" />
      <circle cx={66} cy={58} r={5} fill="#4A8BCB" />
      <circle cx={74} cy={70} r={4} fill="#4A8BCB" />
      <g transform="translate(-20 -27)">
        <Face y={49} spread={9} />
      </g>
    </>
  ),
  triceratops: (
    <>
      <path d="M50 4Q62 10 72 9Q78 20 89 24Q88 36 96 46Q88 56 86 68Q50 88 14 68Q12 56 4 46Q12 36 11 24Q22 20 28 9Q38 10 50 4Z" fill="#F2915C" />
      {[[50, 15], [25, 23], [75, 23], [15, 45], [85, 45]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={4.5} fill="#FFD0A8" />
      ))}
      <ellipse cx={50} cy={60} rx={31} ry={32} fill="#B98AE8" />
      <path d="M26 42L22 20L40 34ZM74 42L78 20L60 34Z" fill="#FFF3D9" stroke="#FFF3D9" strokeWidth={3} strokeLinejoin="round" />
      <path d="M43 62L50 48L57 62Z" fill="#FFF3D9" stroke="#FFF3D9" strokeWidth={3} strokeLinejoin="round" />
      <Eyes y={54} spread={17} />
      <path d="M38 73Q50 83 62 73" stroke={INK} strokeWidth={2.8} fill="none" strokeLinecap="round" />
    </>
  ),
  stegosaurus: (
    <>
      {[[34, 36, -24], [50, 28, -6], [66, 34, 16], [79, 48, 38]].map(([x, y, a]) => (
        <path key={x} d="M0 14L-12 2L0 -20L12 2Z" fill="#FFB02E" stroke="#FFB02E" strokeWidth={3} strokeLinejoin="round" transform={`translate(${x} ${y}) rotate(${a})`} />
      ))}
      <path d="M36 78V91M68 78V91" stroke="#D0524F" strokeWidth={13} strokeLinecap="round" />
      <path d="M22 72Q26 40 54 38Q78 40 86 66L98 78Q88 84 76 80H30Z" fill="#EE7470" />
      <ellipse cx={24} cy={62} rx={22} ry={18} fill="#EE7470" />
      <g transform="translate(-27 11)">
        <Face y={47} spread={8.5} />
      </g>
    </>
  ),
  pterodactyl: (
    <>
      {both(() => (
        <path d="M44 48Q28 24 2 22Q4 46 10 62Q18 54 24 64Q32 58 42 72Z" fill="#F2A24A" />
      ))}
      <path d="M54 32Q70 24 80 6Q58 8 44 24Z" fill="#E8663A" />
      <ellipse cx={50} cy={66} rx={15} ry={23} fill="#FFBE6B" />
      <circle cx={50} cy={39} r={20} fill="#FFBE6B" />
      <path d="M40 46Q50 41 60 46L50 68Z" fill="#E8663A" stroke="#E8663A" strokeWidth={3} strokeLinejoin="round" />
      <Eyes y={36} spread={9} />
    </>
  ),
  babydino: (
    <>
      <path d="M44 12L50 2L56 12L64 8L64 20H36L36 8Z" fill="#FFB02E" />
      <circle cx={50} cy={38} r={28} fill="#7CCB6B" />
      <Face y={38} spread={10} />
      <path d="M12 56L24 48L35 60L46 50L57 60L68 49L78 58L88 54Q90 95 50 95Q10 95 12 56Z" fill="#FFF8E6" stroke="#EBDDBB" strokeWidth={1.5} />
      <circle cx={30} cy={74} r={5} fill="#F5B8C8" />
      <circle cx={54} cy={81} r={6} fill="#F5B8C8" />
      <circle cx={73} cy={71} r={4.5} fill="#F5B8C8" />
    </>
  ),

  lollipop: (
    <>
      <path d="M50 62V97" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
      <circle cx={50} cy={40} r={35} fill="#FF7DB3" />
      <path d="M50 6Q66 16 62 34M84 36Q72 52 58 46M70 69Q52 66 54 50M28 67Q28 50 44 50M15 38Q30 28 42 40M34 9Q48 18 44 34" stroke="#FFC4DE" strokeWidth={6} fill="none" strokeLinecap="round" />
      <circle cx={50} cy={42} r={19} fill="#FF7DB3" />
      <Face y={39} spread={8} />
    </>
  ),
  cupcake: (
    <>
      <path d="M20 56H80L72 93H28Z" fill="#7FD1E8" />
      <path d="M35 58L39 92M50 58V92M65 58L61 92" stroke="#B9E9F5" strokeWidth={4} />
      <path d="M12 58Q6 40 24 37Q26 18 50 17Q74 18 76 37Q94 40 88 58Q82 66 72 60Q62 68 50 61Q38 68 28 60Q18 66 12 58Z" fill="#FFB3D1" />
      <circle cx={50} cy={13} r={9} fill="#E8434E" />
      <path d="M28 32L33 28M66 27L72 31M22 46L26 50M76 46L80 50" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" />
      <Face y={41} spread={10} />
    </>
  ),
  donut: (
    <>
      <circle cx={50} cy={51} r={41} fill="#E8B06A" />
      <path d="M50 14Q88 14 87 50Q86 60 78 62Q74 74 64 74Q54 84 44 76Q32 80 26 68Q12 64 13 48Q14 14 50 14Z" fill="#FF8FC0" />
      {[[28, 32, 30], [42, 22, -30], [66, 24, 40], [78, 40, -20], [24, 54, 70], [68, 64, 20]].map(([x, y, a], i) => (
        <rect key={x} x={-5} y={-2} width={10} height={4} rx={2} fill={['#FFE27A', '#7CF0E0', '#fff'][i % 3]} transform={`translate(${x} ${y}) rotate(${a})`} />
      ))}
      <Eyes y={42} spread={11} />
      <circle cx={50} cy={57} r={7} fill="#CDEBFA" stroke="#E0629C" strokeWidth={2} />
    </>
  ),
  icecream: (
    <>
      <path d="M26 56H74L50 98Z" fill="#E8A95A" stroke="#E8A95A" strokeWidth={4} strokeLinejoin="round" />
      <path d="M36 58L60 80M52 58L66 70M64 58L40 80M48 58L34 70" stroke="#C98A3E" strokeWidth={2.5} />
      <path d="M17 52Q10 10 50 9Q90 10 83 52Q78 64 69 56Q61 68 51 58Q41 68 33 57Q22 64 17 52Z" fill="#FFF3D9" />
      <path d="M50 9Q82 10 84 34Q74 42 66 32Q58 42 50 32Q42 42 34 32Q26 42 16 34Q20 10 50 9Z" fill="#8A5A3C" />
      <circle cx={60} cy={9} r={7} fill="#E8434E" />
      <Face y={44} spread={10} />
    </>
  ),
  sweet: (
    <>
      <path d="M24 50L2 26Q-2 50 2 76ZM76 50L98 26Q102 50 98 76Z" fill="#3FC8A6" />
      <circle cx={50} cy={51} r={32} fill="#5FE0C0" />
      <path d="M28 28Q20 50 28 74M72 28Q80 50 72 74" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      <Face y={47} spread={9} />
    </>
  ),
  cookie: (
    <>
      <path d="M62 12Q60 22 70 24Q70 36 84 34Q92 40 89 54Q84 90 50 91Q10 88 10 50Q12 12 50 11Z" fill="#DDA15E" />
      {[[30, 28], [50, 22], [22, 48], [76, 52], [30, 76], [54, 82], [72, 72]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={5} fill="#6B3E1E" />
      ))}
      <Face y={48} spread={10} />
    </>
  ),
  gummy: (
    <>
      <circle cx={28} cy={16} r={10} fill="#E8434E" />
      <circle cx={72} cy={16} r={10} fill="#E8434E" />
      <ellipse cx={50} cy={74} rx={26} ry={22} fill="#E8434E" />
      <path d="M24 68L14 60M76 68L86 60M34 92L28 95M66 92L72 95" stroke="#E8434E" strokeWidth={14} strokeLinecap="round" />
      <circle cx={50} cy={34} r={28} fill="#F25F68" />
      <ellipse cx={50} cy={76} rx={14} ry={12} fill="#FF8A90" />
      <ellipse cx={34} cy={20} rx={7} ry={4} fill="#FFC0C4" transform="rotate(-35 34 20)" />
      <Face y={34} spread={10} />
    </>
  ),

  unicorn: (
    <>
      <path d="M43 20L50 -4L57 20Z" fill="#FFD25A" stroke="#F0B93A" strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M22 36L24 10L42 24ZM78 36L76 10L58 24Z" fill="#fff" stroke="#E3DDF2" strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M18 76Q4 50 20 30Q30 18 46 20L30 50Z" fill="#F58FC2" />
      <path d="M82 76Q96 50 80 30Q70 18 54 20L70 50Z" fill="#8FC2F5" />
      <ellipse cx={50} cy={56} rx={30} ry={35} fill="#fff" stroke="#E3DDF2" strokeWidth={1.5} />
      <path d="M30 32Q40 14 56 20Q62 32 50 38Q40 30 30 32Z" fill="#B99BF5" />
      <ellipse cx={50} cy={76} rx={19} ry={13} fill="#FFD6E4" />
      <Eyes y={55} spread={14} />
      <path d="M43 78Q50 84 57 78" stroke={INK} strokeWidth={2.5} fill="none" strokeLinecap="round" />
    </>
  ),
  rainbow: (
    <>
      {['#FF6B6B', '#FFB14A', '#FFE066', '#6FD08C', '#5AA9F5'].map((c, i) => (
        <path key={c} d={`M${8 + i * 7} 66A${42 - i * 7} ${42 - i * 7} 0 0 1 ${92 - i * 7} 66`} stroke={c} strokeWidth={7.5} fill="none" />
      ))}
      <path d="M14 88Q2 86 5 74Q10 64 20 68Q28 54 40 62Q50 52 62 62Q74 54 81 68Q92 64 95 75Q97 86 86 88Z" fill="#fff" />
      <Face y={70} spread={9} />
    </>
  ),
  cloud: (
    <>
      <path d="M20 80Q2 78 6 58Q12 44 26 48Q28 20 54 20Q78 22 80 46Q96 46 96 62Q95 80 80 80Z" fill="#fff" />
      <Face y={53} spread={11} />
    </>
  ),
  sun: (
    <>
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d="M43 17L50 1L57 17Z" fill="#FFA726" stroke="#FFA726" strokeWidth={3} strokeLinejoin="round" transform={`rotate(${i * 36} 50 50)`} />
      ))}
      <circle cx={50} cy={50} r={31} fill="#FFD23F" />
      <Face y={47} spread={10} />
    </>
  ),
  heart: (
    <>
      <path d="M50 88Q8 60 10 34Q13 12 32 12Q45 13 50 25Q55 13 68 12Q87 12 90 34Q92 60 50 88Z" fill="#FF6F91" />
      <ellipse cx={27} cy={27} rx={8} ry={5} fill="#FFB3C6" transform="rotate(-40 27 27)" />
      <Face y={42} spread={11} />
    </>
  ),
  balloon: (
    <>
      <path d="M36 66L42 82M64 66L58 82" stroke="#9A6B3F" strokeWidth={2.5} />
      <path d="M50 3Q86 5 84 38Q80 58 62 70H38Q20 58 16 38Q14 5 50 3Z" fill="#F2636F" />
      <path d="M50 3Q30 12 31 38Q33 58 44 70H56Q67 58 69 38Q70 12 50 3Z" fill="#FFE27A" />
      <rect x={38} y={80} width={24} height={16} rx={5} fill="#B9804C" />
      <Face y={35} spread={9} />
    </>
  ),

  snowman: (
    <>
      <circle cx={50} cy={78} r={23} fill="#fff" />
      <circle cx={50} cy={43} r={27} fill="#fff" />
      <path d="M26 21H74M35 20V3H65V20Z" fill="#39506E" stroke="#39506E" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M27 63Q50 76 73 63" stroke="#E8434E" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M63 68L68 88" stroke="#E8434E" strokeWidth={9} strokeLinecap="round" />
      <Eyes y={38} spread={10} />
      <path d="M49 43L68 48L49 51Z" fill="#FF9232" />
      <path d="M41 54.500Q47 59 54 56" stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
    </>
  ),
  polarbear: (
    <>
      {[26, 74].map((x) => (
        <g key={x}>
          <circle cx={x} cy={29} r={12} fill="#fff" />
          <circle cx={x} cy={30} r={6} fill="#CFE3F0" />
        </g>
      ))}
      <circle cx={50} cy={55} r={34} fill="#fff" />
      <ellipse cx={50} cy={66} rx={14} ry={11} fill="#E8F2F8" />
      <ellipse cx={50} cy={60.5} rx={5.5} ry={4} fill="#39506E" />
      <Eyes y={49} spread={12} />
      <Cheeks y={62} />
      <Smile y={68} width={4} />
    </>
  ),
  seal: (
    <>
      <path d="M78 74Q92 66 97 76Q92 82 97 92Q84 92 76 84Z" fill="#8397AE" />
      <path d="M12 88Q12 12 46 12Q76 14 76 50Q78 70 86 80Q86 90 74 90Z" fill="#9DB1C8" />
      <path d="M16 74L4 88H22Z" fill="#8397AE" stroke="#8397AE" strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={46} cy={50} rx={17} ry={11} fill="#E4EDF5" />
      <ellipse cx={46} cy={43} rx={5.5} ry={4} fill={INK} />
      <path d="M46 47Q42 55 37 51M46 47Q50 55 55 51M24 50L14 48M24 55L15 58M68 50L78 48M68 55L77 58" stroke={INK} strokeWidth={2} fill="none" strokeLinecap="round" />
      <g transform="translate(-4 0)">
        <Eyes y={33} spread={13} />
      </g>
    </>
  ),
  reindeer: (
    <>
      {both(() => (
        <>
          <path d="M34 30Q24 20 26 2M26 16L12 8M29 24L14 24" stroke="#8A5A3C" strokeWidth={5.5} fill="none" strokeLinecap="round" />
          <ellipse cx={18} cy={42} rx={12} ry={7} fill="#B9804C" transform="rotate(20 18 42)" />
        </>
      ))}
      <ellipse cx={50} cy={58} rx={28} ry={34} fill="#C98F5A" />
      <ellipse cx={50} cy={74} rx={20} ry={16} fill="#F0D3B0" />
      <circle cx={50} cy={67} r={8.5} fill="#E8434E" />
      <circle cx={47} cy={64} r={2.5} fill="#fff" opacity={0.8} />
      <Eyes y={49} spread={12} />
      <Smile y={80} width={5} />
    </>
  ),
  snowflake: (
    <>
      <g stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none">
        {[0, 60, 120].map((a) => (
          <path key={a} d="M50 6V94M38 12L50 23L62 12M38 88L50 77L62 88" transform={`rotate(${a} 50 50)`} />
        ))}
      </g>
      <circle cx={50} cy={50} r={22} fill="#fff" />
      <Face y={47} spread={8.5} />
    </>
  ),
};

interface Props {
  id: FriendId;
  size: number | string;
}

/** One of the characters that float around: an animal from the avatars, or someone from the theme. */
export function Friend({ id, size }: Props) {
  if (!(id in CHARACTERS)) return <Avatar id={id as Exclude<FriendId, CharacterId>} size={size} />;
  const [label, bg] = CHARACTERS[id as CharacterId];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={label} style={{ overflow: 'visible' }}>
      <circle cx={50} cy={50} r={50} fill={bg} />
      <g transform="translate(10 10) scale(0.8)">{ART[id as CharacterId]}</g>
    </svg>
  );
}
