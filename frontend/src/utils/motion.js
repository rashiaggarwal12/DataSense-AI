import { useEffect, useState } from "react";

export function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

// Animates 0 -> target with an ease-out curve. Runs once per mount,
// so earlier answers in the chat don't re-animate.
export function useCountUp(target, enabled = true, duration = 700) {
  const animate = enabled && Number.isFinite(target) && !prefersReducedMotion();
  const [value, setValue] = useState(animate ? 0 : target);

  useEffect(() => {
    if (!animate) return;
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      setValue(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return value;
}

// Reveals text word by word. Long answers speed up so every answer
// finishes in roughly 1.5-2.5 seconds.
export function useTypewriter(text, enabled = true) {
  const words = text.split(/(\s+)/); // keep whitespace tokens
  const animate = enabled && !prefersReducedMotion();
  const [count, setCount] = useState(animate ? 0 : words.length);

  useEffect(() => {
    if (!animate) return;
    const step = Math.max(1, Math.ceil(words.length / 70));
    const id = setInterval(() => {
      setCount((c) => {
        const next = c + step;
        if (next >= words.length) clearInterval(id);
        return Math.min(next, words.length);
      });
    }, 28);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const done = count >= words.length;
  return { shown: done ? text : words.slice(0, count).join(""), done };
}
