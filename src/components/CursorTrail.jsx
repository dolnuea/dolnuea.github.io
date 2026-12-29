import { useEffect, useRef, useState } from "react";

const purple = ["#a855f7", "#c084fc", "#e9d5ff"];
const gold = ["#fbbf24", "#fde68a"];

export default function CursorTrail() {
  const layer = useRef(null);

  const [reduced, setReduced] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [optIn, setOptIn] = useState(() => {
    try { return localStorage.getItem("cursorSparkles") === "on"; }
    catch { return false; }
  });

  function toggleSparkles() {
    setOptIn(!optIn);
    try { localStorage.setItem("cursorSparkles", optIn ? "off" : "on"); }
    catch { /* Keep the preference for this visit. */ }
  }

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reduced && !optIn) return;
    const container = layer.current;

    let previous;
    let count = 0;

    function emit(x, y, dx, dy, palette, burst = false) {
      const star = document.createElement("span");
      const size = (burst ? 14 : 10) + Math.random() * 8;
      Object.assign(star.style, {
        position: "absolute",
        left: x - size / 2 + "px",
        top: y - size / 2 + "px",
        width: size + "px",
        height: size + "px",
        background: palette[Math.floor(Math.random() * palette.length)],
        clipPath: "polygon(50% 0, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0 50%, 39% 39%)",
      });
      container.appendChild(star);
      const peak = burst ? 0.35 : 0.1;
      const animation = star.animate([
        { opacity: 0, transform: "translate(0,0) rotate(0deg) scale(.2)" },
        { opacity: .98, offset: .18,
          transform: `translate(${dx * peak}px,${dy * peak}px) rotate(20deg) scale(1)` },
        { opacity: 0, transform: `translate(${dx}px,${dy}px) rotate(95deg) scale(.05)` },
      ], { duration: (burst ? 580 : 720) + Math.random() * 180, fill: "forwards" });
      animation.onfinish = () => star.remove();
    }

    function trail(event) {
      if (event.pointerType !== "mouse" || event.buttons) return;
      const { clientX: x, clientY: y, timeStamp: time } = event;
      if (previous && (time - previous.time < 16 ||
        Math.hypot(x - previous.x, y - previous.y) < 5)) return;
      previous = { x, y, time };
      emit(x + Math.random() * 12 - 6, y + Math.random() * 12 - 6,
        Math.random() * 12 - 6, 8 + Math.random() * 12, count++ % 3 === 1 ? gold : purple);
    }

    function burst(event) {
      if (event.detail === 0) return;
      const offset = Math.random() * Math.PI * 2;
      for (let i = 0; i < 10; i++) {
        const angle = offset + i * Math.PI / 5;
        const radius = 36 + Math.random() * 32;
        emit(event.clientX, event.clientY, Math.cos(angle) * radius,
          Math.sin(angle) * radius, purple, true);
      }
    }

    const clear = () => container.replaceChildren();
    window.addEventListener("pointermove", trail, true);
    window.addEventListener("click", burst, true);

    return () => {
      window.removeEventListener("pointermove", trail, true);
      window.removeEventListener("click", burst, true);

      clear();
    };
  }, [reduced, optIn]);

  return (
    <>
      {reduced && (
        <button type="button" onClick={toggleSparkles} aria-pressed={optIn}
          style={{ position: "fixed", bottom: 12, right: 12, zIndex: 1200,
            background: "#241541", color: "#f4deff", border: "1px solid #b58aef",
            padding: "8px 12px", borderRadius: 24, font: "14px system-ui" }}>
          {optIn ? "✦ Sparkles on" : "✦ Enable sparkles"}
        </button>
      )}
      <div ref={layer} aria-hidden="true" className="cursor-trail"
      style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden",
        zIndex: 1600, filter: "drop-shadow(0 0 2px #a855f799)" }} />
    </>
  );
}
