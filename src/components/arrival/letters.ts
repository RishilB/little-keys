/** The app's own rounded letters, as single lines to be drawn with a thick pen. 100 units tall. */
export const LETTERS: Record<string, [width: number, d: string]> = {
  A: [84, 'M0 100L42 0L84 100M15 66H69'],
  B: [62, 'M0 0V100H33A27 27 0 0 0 33 46H0M0 0H28A23 23 0 0 1 28 46'],
  C: [78, 'M78 20A46 50 0 1 0 78 80'],
  E: [54, 'M54 0H0V100H54M0 49H46'],
  F: [52, 'M52 0H0V100M0 49H44'],
  L: [50, 'M0 0V100H50'],
  N: [72, 'M0 100V0L72 100V0'],
  O: [100, 'M50 0A50 50 0 0 1 50 100A50 50 0 0 1 50 0Z'],
  P: [60, 'M0 100V0H31A29 29 0 0 1 31 58H0'],
  S: [62, 'M58 17C53 6 43 0 31 0C14 0 3 10 3 25C3 41 16 45 32 49C49 53 61 59 61 75C61 91 48 100 31 100C16 100 5 93 0 81'],
  T: [70, 'M0 0H70M35 0V100'],
};
