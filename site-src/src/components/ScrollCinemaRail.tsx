import { motion, useScroll, useSpring } from 'motion/react';

export function ScrollCinemaRail() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 34,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent"
    >
      <motion.div
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="h-full w-full bg-gradient-to-r from-[#FF5A26] via-[#FFB347] to-[#FFF1E6] shadow-[0_0_12px_rgba(255,90,38,0.65)]"
      />
    </div>
  );
}
