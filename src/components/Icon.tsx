export type IconName =
  | 'home'
  | 'speaker'
  | 'speaker-off'
  | 'music'
  | 'music-off'
  | 'expand'
  | 'shrink'
  | 'replay'
  | 'keyboard'
  | 'close'
  | 'trash'
  | 'edit'
  | 'play'
  | 'plus'
  | 'lock'
  | 'swap'
  | 'back'
  | 'next'
  | 'heart'
  | 'mic'
  | 'stop'
  | 'grownups'
  | 'games'
  | 'clock'
  | 'download';

const PATHS: Record<IconName, string> = {
  home: 'M4 11 12 4l8 7v9h-5.5v-6h-5v6H4z',
  speaker: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4z M15.5 9.5a3.5 3.5 0 0 1 0 5 M18 7a7 7 0 0 1 0 10',
  'speaker-off': 'M4 9.5h3.5L12 5.5v13l-4.5-4H4z M16 9.5l5 5 M21 9.5l-5 5',
  music: 'M9 18V6l11-2v12 M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z M20 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  'music-off': 'M9 18V9 M9 6l11-2v9 M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z M3 3l18 18',
  expand: 'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5',
  shrink: 'M9 4v5H4 M20 9h-5V4 M15 20v-5h5 M4 15h5v5',
  replay: 'M4.5 12a7.5 7.5 0 1 0 2.2-5.3 M4 4v4.5h4.5',
  keyboard: 'M3 6.5h18v11H3z M7 10h.01 M11 10h.01 M15 10h.01 M19 10h.01 M7 14h10',
  close: 'M6 6l12 12 M18 6 6 18',
  trash: 'M4 7h16 M9 7V4.5h6V7 M6.5 7l1 13h9l1-13 M10 11v5 M14 11v5',
  edit: 'M4 20h4L19 9l-4-4L4 16z M13.5 6.5l4 4',
  plus: 'M12 5v14 M5 12h14',
  lock: 'M6 11h12v9H6z M8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  swap: 'M4 8h14 M14 4l4 4-4 4 M20 16H6 M10 12l-4 4 4 4',
  play: 'M7 5v14l12-7z',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  heart: 'M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 11.500 19 15 12 20z',
  mic: 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0z M5.5 11a6.500 6.500 0 0 0 13 0 M12 17.500V21',
  stop: 'M7 7h10v10H7z',
  // A grown-up and a child.
  grownups: 'M9 10.5a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z M2.500 20v-1.500A5 5 0 0 1 7.500 13.500h3 M17 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z M12.500 20.500a4.500 4 0 0 1 9 0',
  games: 'M8 7.500h8a5 5 0 0 1 5 5v2a3 3 0 0 1-5.500 1.500h-7A3 3 0 0 1 3 14.500v-2a5 5 0 0 1 5-5z M8 10v4 M6 12h4 M15 11h.01 M17.500 13h.01',
  clock: 'M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17z M12 7.500V12l3 2',
  download: 'M12 4v11 M7.500 10.500 12 15l4.500-4.500 M5 20h14',
};

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
