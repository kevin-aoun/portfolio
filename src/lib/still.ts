// Automatic motion follows the system, including changes made with the page open.
const preference = matchMedia('(prefers-reduced-motion: reduce)');
export const isStill = () => preference.matches;
export const onStill = (listener: (still: boolean) => void) => {
  preference.addEventListener('change', (event) => listener(event.matches));
};
