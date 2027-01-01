import { useEffect } from "react";
import { motion, MotionConfig, useMotionValue, useSpring, useTransform } from "motion/react";
import { Link } from "react-router-dom";

const sheets = ["Meeting notes", "Reading list", "Big idea"];

const particles = Array.from({ length: 12 }, (_, i) => ({
  id: `particle-${i}`,
  style: { left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, animationDelay: `${-i}s` },
}));

export default function Welcome() {
  const mx = useSpring(useMotionValue(0));
  const my = useSpring(useMotionValue(0));
  const rotateY = useTransform(mx, [-0.5, 0.5], [-16, 16]);
  const rotateX = useTransform(my, [-0.5, 0.5], [12, -12]);
  useEffect(() => {
    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    }
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [mx, my]);
  return (
    <MotionConfig reducedMotion="user">
      <main className="welcome">
        {particles.map((particle) => (
          <i key={particle.id} className="particle" aria-hidden="true" style={particle.style} />
        ))}
        <motion.div initial="off" animate="on" variants={{ on: { transition: { staggerChildren: 0.12 } } }}>
          {[
            <strong key="brand" className="brand">NoteFlow</strong>,
            <h1 key="title">Your thoughts. Beautifully organized.</h1>,
            <p key="text">Capture ideas, organize your thoughts, and turn inspiration into action.</p>,
            <div key="cta" className="cta">
              <Link to="/signup" className="cta-main">Get Started</Link>
              <Link to="/login">Explore Notes</Link>
            </div>,
          ].map((el) => (
            <motion.div key={el.key} variants={{ off: { opacity: 0, y: 24 }, on: { opacity: 1, y: 0 } }}>{el}</motion.div>
          ))}
        </motion.div>
        <motion.div className="stack" aria-hidden="true" style={{ rotateX, rotateY }}>
          {sheets.map((title, i) => (
            <div key={title} className="sheet" style={{ transform: `translate3d(${i * 28 - 28}px, ${i * 56 - 56}px, ${i * 60}px)` }}>
              <b>{title}</b><span /><span /><span />
            </div>
          ))}
        </motion.div>
      </main>
    </MotionConfig>
  );
}
