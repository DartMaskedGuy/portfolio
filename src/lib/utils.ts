export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** Signature easing used across the site — a soft exponential ease-out. */
export const EASE = [0.16, 1, 0.3, 1] as const;

export const wrap = (min: number, max: number, v: number) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};
