/** The cartoon cast of Animal Band and Bedtime. Their voices are the recordings of the same name. */
export type BuddyId = 'dog' | 'cow' | 'elephant' | 'cat' | 'duck' | 'owl';

export type SleeperId = Exclude<BuddyId, 'owl'> | 'pip';

/** Who gets tucked in. The owl stays up: it keeps watch at the window. */
export const SLEEPERS: { id: SleeperId; name: string }[] = [
  { id: 'dog', name: 'Dog' },
  { id: 'cow', name: 'Cow' },
  { id: 'elephant', name: 'Elephant' },
  { id: 'cat', name: 'Cat' },
  { id: 'duck', name: 'Duck' },
  { id: 'pip', name: 'Pip' },
];
