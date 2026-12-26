// Shared with scripts/robot-frames.mjs: a single 8×8 mask of the same camera path.
export const poses: Record<string, number> = {
  wristA: 0, wristB: 20, armA: 28, armB: 34, torsoA: 38, torsoB: 43,
  legsA: 47, legsB: 52, brainA: 55, brainB: 59, bodyA: 63, bodyB: 63,
};

export function robotFrames(container: HTMLElement, keys: string[], reduced: boolean, rtl: boolean) {
  const el = document.createElement('div');
  el.className = 'robot-frames';
  el.setAttribute('aria-hidden', 'true');
  container.prepend(el);
  const first = keys.indexOf('wristA'), arm = keys.indexOf('armA'), end = keys.indexOf('bodyB');
  let current = -1, last = -1, dx = 0, dy = 0, shrink = 0;
  function seek(k: number) {
    last = k;
    if (k < first - 0.25 || k >= end + 1) {
      if (current !== -1) { el.style.opacity = '0'; current = -1; }
      return;
    }
    const at = Math.min(end, Math.max(first, reduced ? Math.round(k) : k));
    const i = Math.floor(at), a = poses[keys[i]], b = poses[keys[Math.ceil(at)]];
    const frame = Math.round(a + (b - a) * (at - i));
    if (frame !== current) {
      el.style.maskPosition = `${(frame % 8) * 100 / 7}% ${Math.floor(frame / 8) * 100 / 7}%`;
      current = frame;
    }
    const pull = Math.min(1, Math.max(0, at - arm + 1));
    el.style.opacity = String(Math.min(1, (k - first + 0.25) * 4, end + 1 - k));
    el.style.transform = `translate(-50%, -50%) translate(${pull * dx}px, ${pull * dy}px) scale(${1 - pull * shrink})`;
  }
  function fit(panel: HTMLElement, bar: HTMLElement) {
    const top = bar.getBoundingClientRect().bottom;
    const width = container.clientWidth, height = container.clientHeight;
    const size = Math.min(height - top, width * 1.4);
    const above = panel.offsetWidth > width * 0.75;
    const room = above ? panel.offsetTop - top : Math.min(height - top, (width - panel.offsetWidth) * 1.15);
    dx = above ? 0 : width * (rtl ? -0.26 : 0.26);
    dy = above ? (panel.offsetTop - height) / 2 : 0;
    shrink = 1 - Math.min(1, Math.max(0, room) / size);
    el.style.height = `${size}px`;
    el.style.top = `${(top + height) / 2}px`;
    seek(last);
  }
  return { fit, seek };
}
