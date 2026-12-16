// Environment detection shared by every effect.
const mq = (q) => window.matchMedia(q);
const reducedMQ = mq('(prefers-reduced-motion: reduce)');
const fineMQ = mq('(hover: hover) and (pointer: fine)');

export const env = {
  get reduced() { return reducedMQ.matches; },
  get fine() { return fineMQ.matches; },        // mouse / trackpad → spotlight + proximity follow the cursor
  get coarse() { return !fineMQ.matches; },     // touch-first → drag & tap interactions
  // Modest devices get lighter canvases (fewer points, lower DPR)
  get lite() { return (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4; },
  get dpr() { return Math.min(window.devicePixelRatio || 1, this.lite ? 1.5 : 2); },
};

const listeners = new Set();
export function onEnvChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
[reducedMQ, fineMQ].forEach((m) => m.addEventListener('change', () => listeners.forEach((fn) => fn(env))));

export function cssVar(name, el = document.documentElement) {
  return getComputedStyle(el).getPropertyValue(name).trim();
}
