const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

const FROM = [229, 229, 229];
const TO = [10, 10, 10];

export function initServicos(root = document.querySelector("[data-services]")) {
  if (!root) return;

  const items = [...root.querySelectorAll("[data-service]")];

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach((el) => (el.style.color = `rgb(${TO.join(",")})`));
    return;
  }

  let raf = 0;

  function paint() {
    raf = 0;
    const vh = window.innerHeight;
    for (const el of items) {
      const top = el.getBoundingClientRect().top;
      const k = clamp01((vh * 0.85 - top) / (vh * 0.25));
      const c = FROM.map((f, i) => Math.round(f + (TO[i] - f) * k));
      el.style.color = `rgb(${c.join(",")})`;
    }
  }

  const request = () => {
    if (!raf) raf = requestAnimationFrame(paint);
  };

  paint();
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
}