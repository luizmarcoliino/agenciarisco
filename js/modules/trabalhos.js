const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const span = (t, a, b) => clamp01((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const easeInOut3 = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut3 = (x) => 1 - Math.pow(1 - clamp01(x), 3);

const ZOOM = [0, 0.35];
const WIPE_IN = [-0.25, 0];
const SINK = [0.75, 1];
const PANEL_START = 0.05;
const PANEL_STEP = 0.13;
const PANEL_DUR = 0.16;
const CARD_TOP = 48;

export function initTrabalhos(root = document.querySelector("[data-work]")) {
  if (!root) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.setAttribute("data-static", "");
    return;
  }

  const track = root.querySelector("[data-work-track]");
  const cases = [...root.querySelectorAll("[data-case]")].map((el) => ({
    el,
    panelsBox: el.querySelector(".case-panels"),
    panels: [...el.querySelectorAll(".case-panel")].map((p) => ({ el: p, img: p.querySelector("img") })),
    info: el.querySelector(".case-info"),
  }));
  const n = cases.length;
  const narrow = window.matchMedia("(max-width: 48rem)");
  track.style.setProperty("--cases", n);

  let raf = 0;

  function paint() {
    raf = 0;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const r = track.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const p = clamp01(-r.top / (r.height - vh));
    const t = p * n;

    const cardW = Math.max(Math.min(vw * 0.2, 256), Math.min(vw * 0.4, 160));
    const cardH = cardW * 1.25;

    cases.forEach((c, i) => {
      const local = t - i;

      if (i === 0) {
        const open = easeInOut3(span(t, ...ZOOM));
        const x = lerp((vw - cardW) / 2, 0, open);
        const top = lerp(CARD_TOP, 0, open);
        const bottom = lerp(vh - CARD_TOP - cardH, 0, open);
        const shift = lerp(CARD_TOP + cardH / 2 - vh / 2, 0, open);
        c.el.style.clipPath = `inset(${top.toFixed(1)}px ${x.toFixed(1)}px ${bottom.toFixed(1)}px round ${lerp(16, 0, open).toFixed(1)}px)`;
        c.panelsBox.style.transform = `translateY(${shift.toFixed(1)}px) scale(${lerp(1.3, 1, open).toFixed(4)})`;
      } else {
        const w = easeInOut3(span(local, ...WIPE_IN));
        c.el.style.clipPath = `inset(${((1 - w) * 100).toFixed(2)}% 0 0 0)`;
        c.panelsBox.style.transform = `translateY(${((1 - w) * 12).toFixed(2)}%)`;
      }

      const sink = i < n - 1 ? easeInOut3(span(local, ...SINK)) : 0;
      c.el.style.filter = sink > 0 ? `brightness(${(1 - 0.55 * sink).toFixed(3)})` : "";

      const start = i === 0 ? ZOOM[1] : PANEL_START;
      const stacked = narrow.matches;
      c.panels.forEach((pn, j) => {
        if (!stacked) {
          pn.el.style.clipPath = "";
          const y = (0.5 - clamp01(local)) * (j === 0 ? 6 : -8);
          if (pn.img) pn.img.style.transform = `translateY(${y.toFixed(2)}%) scale(1.14)`;
          return;
        }
        if (j === 0) return;
        const k = easeOut3(span(local, start + (j - 1) * PANEL_STEP, start + (j - 1) * PANEL_STEP + PANEL_DUR));
        pn.el.style.clipPath = `inset(${((1 - k) * 100).toFixed(2)}% 0 0 0)`;
        if (pn.img) pn.img.style.transform = `scale(${lerp(1.2, 1, k).toFixed(4)})`;
      });

      const infoStart = i === 0 ? ZOOM[1] - 0.1 : 0.05;
      const info = span(local, infoStart, infoStart + 0.15) * (1 - span(local, 0.68, 0.75) * (i < n - 1 ? 1 : 0));
      c.info.style.opacity = info.toFixed(3);
      c.info.style.transform = `translateY(${((1 - info) * 8).toFixed(1)}px)`;
    });
  }

  const request = () => {
    if (!raf) raf = requestAnimationFrame(paint);
  };

  paint();
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
}