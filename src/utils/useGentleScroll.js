import { useEffect } from "react";

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

// Desce a página devagar, até o fim da capa, e cancela assim que o convidado interage.
export default function useGentleScroll(active, { delayMs = 3500, durationMs = 4500 } = {}) {
  useEffect(() => {
    if (!active) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let timer = 0;
    const events = ["touchstart", "wheel", "mousedown", "keydown"];

    const stop = () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      events.forEach((name) => window.removeEventListener(name, stop));
    };
    events.forEach((name) => window.addEventListener(name, stop, { passive: true }));

    timer = setTimeout(() => {
      if (window.scrollY > 10) return stop(); // o convidado já rolou sozinho

      const hero = document.querySelector(".hero");
      const start = window.scrollY;
      const distance = (hero ? hero.offsetHeight : window.innerHeight) - start;
      const t0 = performance.now();

      const step = (now) => {
        const progress = Math.min((now - t0) / durationMs, 1);
        // "instant" evita conflito com o scroll-behavior: smooth do CSS
        window.scrollTo({ top: start + distance * easeInOut(progress), behavior: "instant" });
        if (progress < 1) raf = requestAnimationFrame(step);
        else stop();
      };
      raf = requestAnimationFrame(step);
    }, delayMs);

    return stop;
  }, [active, delayMs, durationMs]);
}
