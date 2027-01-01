import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import type { ReactNode, PointerEvent } from "react";

export default function TiltCard({ children, index }: Readonly<{ children: ReactNode; index: number }>) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(x);
  const rotateY = useSpring(y);
  function move(e: PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set(((e.clientY - r.top) / r.height - 0.5) * -7);
    y.set(((e.clientX - r.left) / r.width - 0.5) * 7);
  }
  return (
    <motion.div layout={!reduce} initial={reduce ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.85 }}
      transition={{ delay: Math.min(index * 0.05, 0.3) }} whileTap={{ scale: 0.98 }}
      style={{ rotateX, rotateY, transformPerspective: 900, display: "grid" }}
      onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }}>
      {children}
    </motion.div>
  );
}
