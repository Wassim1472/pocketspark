export const choices = [
  ['budget', 'Make my money last until payday'],
  ['pause', 'Think twice about a purchase'],
  ['goals', 'Save for something specific'],
  ['expense', 'See where my money goes'],
] as const;

export type FirstAction = typeof choices[number][0] | 'explore';

export function readFocus(value: unknown): FirstAction | null {
  if (value === 'explore') return value;
  return choices.find(([key]) => key === value)?.[0] ?? null;
}
