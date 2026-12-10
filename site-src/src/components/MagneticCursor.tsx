import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export function MagneticCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [pressed, setPressed] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, { stiffness: 460, damping: 32, mass: 0.35 });
  const y = useSpring(rawY, { stiffness: 460, damping: 32, mass: 0.35 });

  useEffect(() => {
    const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(e.clientX > 20 && e.clientY > 20);
      const target = (e.target as HTMLElement | null)?.closest('[data-cursor]') as HTMLElement | null;
      setLabel(target?.getAttribute('data-cursor') || null);
    };
    const onScroll = () => {
      const cx = rawX.get();
      const cy = rawY.get();
      if (cx <= 20 || cy <= 20) {
        setVisible(false);
        setLabel(null);
        return;
      }
      const el = document.elementFromPoint(cx, cy) as HTMLElement | null;
      const target = el?.closest('[data-cursor]') as HTMLElement | null;
      setLabel(target?.getAttribute('data-cursor') || null);
    };
    const onLeave = () => {
      setVisible(false);
      setLabel(null);
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, [rawX, rawY]);

  if (!enabled || !visible) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y, translateX: '-50%', translateY: '-50%' }}
      className="pointer-events-none fixed left-0 top-0 z-[90] hidden md:flex items-center justify-center"
    >
      {label ? (
        <motion.div
          initial={{ scale: 0.85, opacity: 0.7 }}
          animate={{ scale: pressed ? 0.92 : 1, opacity: 1 }}
          transition={{ duration: 0.16 }}
          className="rounded-full border border-[#E85D2A]/50 bg-[#111114]/92 px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-[#F3F0EA] shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md whitespace-nowrap uppercase"
        >
          {label}
        </motion.div>
      ) : (
        <motion.div
          animate={{ scale: pressed ? 0.78 : 1 }}
          transition={{ duration: 0.14 }}
          className="h-5 w-5 rounded-full border border-[#F3F0EA]/65 bg-[#09090B]/35 shadow-[0_0_0_1px_rgba(9,9,11,0.45)] backdrop-blur-[2px]"
        >
          <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E85D2A]" />
        </motion.div>
      )}
    </motion.div>
  );
}
