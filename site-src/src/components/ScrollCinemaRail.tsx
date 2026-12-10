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
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] bg-transparent"
    >
      <motion.div
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="h-full w-full bg-gradient-to-r from-[#E85D2A] via-[#F47B4E] to-[#F3F0EA] shadow-[0_0_12px_rgba(232,93,42,0.45)]"
      />
    </div>
  );
}
