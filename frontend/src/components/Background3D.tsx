import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import "./Background3D.css";

export default function Background3D() {
  const ref = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const calm = !["/welcome", "/login", "/signup"].includes(pathname);

  useEffect(() => {
    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      ref.current?.style.setProperty("--mx", String(e.clientX / window.innerWidth - 0.5));
      ref.current?.style.setProperty("--my", String(e.clientY / window.innerHeight - 0.5));
    }
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <div ref={ref} className={calm ? "bg3d bg3d-calm" : "bg3d"} aria-hidden="true">
      <div className="bg3d-grid" />
      {[1, 2, 3].map((n) => <div key={n} className={`orb orb${n}`} />)}
      <div className="bg3d-scene">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className={`float f${n}`}>
            <div className="cube">{[1, 2, 3, 4, 5, 6].map((f) => <i key={f} />)}</div>
          </div>
        ))}
        {[5, 6, 7].map((n) => <div key={n} className={`float f${n} paper`} />)}
      </div>
    </div>
  );
}
