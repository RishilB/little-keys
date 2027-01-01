/** How a child's home looks. The colours are in styles.css (the first three) and themes.css. */

export type ThemeId = 'sunshine' | 'blossom' | 'ocean' | 'spooky' | 'space' | 'dino' | 'candy' | 'rainbow' | 'snowy';

export const THEMES: { id: ThemeId; label: string }[] = [
  { id: 'sunshine', label: 'Sunshine' },
  { id: 'blossom', label: 'Blossom' },
  { id: 'ocean', label: 'Ocean' },
  { id: 'spooky', label: 'Spooky' },
  { id: 'space', label: 'Space' },
  { id: 'dino', label: 'Dinosaur' },
  { id: 'candy', label: 'Candy' },
  { id: 'rainbow', label: 'Rainbow' },
  { id: 'snowy', label: 'Snowy' },
];
