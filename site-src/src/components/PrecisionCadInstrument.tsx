import { useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from '@/lib/sound';
import { cn } from '@/lib/utils';

const OUTER_TICKS = Array.from({ length: 72 }, (_, i) => i * 5);
const GEAR_TEETH = Array.from({ length: 24 }, (_, i) => (i / 24) * 360);
const INNER_TEETH = Array.from({ length: 12 }, (_, i) => (i / 12) * 360);
const RATIOS = [1.5, 2.4, 3.6] as const;

export function PrecisionCadInstrument() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [angleDeg, setAngleDeg] = useState(28.4);
  const [hovering, setHovering] = useState(false);
  const [ratio, setRatio] = useState<(typeof RATIOS)[number]>(1.5);
  const [rpm, setRpm] = useState(36);

  const [visible,setVisible] = useState(false);
  useEffect(()=>{
    const io=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));
    io.observe(wrapRef.current!);
    return ()=>io.disconnect();
  },[]);
  // 空闲时按真实 RPM 驱动主从齿轮啮合转速，指针滑入后实时校准角度
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (!visible || hovering) return;
    let raf = 0;
    let last = performance.now();
    const degPerSec = (rpm / 36) * 14.5;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) * 0.001);
      last = now;
      setAngleDeg((prev) => (prev + dt * degPerSec) % 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, hovering, rpm]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rad = Math.atan2(e.clientY - cy, e.clientX - cx);
    const deg = ((rad * 180) / Math.PI + 360) % 360;
    setAngleDeg(deg);
  };

  const formattedDeg = useMemo(() => angleDeg.toFixed(1).padStart(5, '0'), [angleDeg]);
  const counterDeg = -angleDeg * ratio;
  const torqueNm = (ratio * 12.4 * (rpm / 36) ** 0.3).toFixed(1);

  return (
    <figure className="group flex flex-col gap-3">
      <div
        ref={wrapRef}
        data-cad-box=""
        data-cad-tag="CAD // SPEC-01 ±0.02MM"
        data-cursor="旋转调校齿轮"
        onPointerEnter={() => setHovering(true)}
        onPointerLeave={() => setHovering(false)}
        onPointerMove={handlePointerMove}
        className="relative overflow-hidden rounded-3xl border border-white/12 bg-[#111114] p-6 sm:p-7 shadow-[0_24px_65px_rgba(0,0,0,0.55)] select-none"
      >
        {/* 建筑制图角标星 */}
        <span aria-hidden="true" className="absolute left-4 top-4 font-mono text-xs text-white/25">+</span>
        <span aria-hidden="true" className="absolute right-4 top-4 font-mono text-xs text-white/25">+</span>

        <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#9A9893] uppercase">
          <span>HARMONIC ACTUATOR // SPEC-01</span>
          <span className="rounded-full border border-[#E85D2A]/45 bg-[#E85D2A]/15 px-2.5 py-0.5 text-[#E85D2A] font-semibold tabular-nums">
            θ {formattedDeg}°
          </span>
        </div>

        {/* 高精度黑曜发光谐波齿轮工程矢量仪表（钛白 × 信号铜橙） */}
        <div className="relative mx-auto aspect-square w-full max-w-[300px]">
          <svg
            viewBox="0 0 360 360"
            className="h-full w-full overflow-visible"
            role="img"
            aria-label="精密机械谐波齿轮工程制图互动装置"
          >
            <defs>
              <radialGradient id="cadSurface" cx="50%" cy="46%" r="54%">
                <stop offset="0%" stopColor="#1C1C22" />
                <stop offset="68%" stopColor="#121216" />
                <stop offset="100%" stopColor="#0A0A0D" />
              </radialGradient>
              <linearGradient id="copperArc" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E85D2A" />
                <stop offset="100%" stopColor="#E8E6E1" />
              </linearGradient>
            </defs>

            <circle cx="180" cy="180" r="164" fill="url(#cadSurface)" stroke="#E8E6E1" strokeOpacity="0.14" strokeWidth="1" />
            <circle cx="180" cy="180" r="154" fill="none" stroke="#E8E6E1" strokeOpacity="0.1" strokeDasharray="3 4" strokeWidth="1" />

            <line x1="12" y1="180" x2="348" y2="180" stroke="#E8E6E1" strokeOpacity="0.12" strokeWidth="1" />
            <line x1="180" y1="12" x2="180" y2="348" stroke="#E8E6E1" strokeOpacity="0.12" strokeWidth="1" />

            {OUTER_TICKS.map((deg) => {
              const major = deg % 30 === 0;
              const rad = (deg * Math.PI) / 180;
              const r1 = major ? 136 : 144;
              const r2 = 152;
              return (
                <line
                  key={deg}
                  x1={180 + Math.cos(rad) * r1}
                  y1={180 + Math.sin(rad) * r1}
                  x2={180 + Math.cos(rad) * r2}
                  y2={180 + Math.sin(rad) * r2}
                  stroke={major ? '#E85D2A' : '#E8E6E1'}
                  strokeOpacity={major ? 0.9 : 0.25}
                  strokeWidth={major ? 1.6 : 0.9}
                />
              );
            })}

            {/* 外环 24 齿主动传动齿轮 */}
            <g transform={`rotate(${angleDeg} 180 180)`}>
              <circle cx="180" cy="180" r="118" fill="none" stroke="#E8E6E1" strokeOpacity="0.22" strokeWidth="1.2" />
              <circle cx="180" cy="180" r="102" fill="none" stroke="#E8E6E1" strokeOpacity="0.58" strokeWidth="2.2" />
              {GEAR_TEETH.map((deg) => (
                <rect
                  key={deg}
                  x={176}
                  y={58}
                  width={8}
                  height={14}
                  rx={1.5}
                  fill="#E8E6E1"
                  fillOpacity="0.85"
                  transform={`rotate(${deg} 180 180)`}
                />
              ))}
              {/* 铜橙传感弧段 */}
              <circle
                cx="180"
                cy="180"
                r="128"
                fill="none"
                stroke="url(#copperArc)"
                strokeWidth="3.2"
                strokeDasharray="130 680"
                strokeLinecap="round"
              />
              <circle cx="298" cy="180" r="4.5" fill="#E85D2A" />
            </g>

            {/* 内圈反向啮合 12 齿行星芯 */}
            <g transform={`rotate(${counterDeg} 180 180)`}>
              <circle cx="180" cy="180" r="64" fill="#111114" stroke="#E8E6E1" strokeOpacity="0.65" strokeWidth="2" />
              {INNER_TEETH.map((deg) => (
                <rect
                  key={deg}
                  x={177}
                  y={104}
                  width={6}
                  height={11}
                  rx={1}
                  fill="#E85D2A"
                  transform={`rotate(${deg} 180 180)`}
                />
              ))}
              {[0, 90, 180, 270].map((deg) => (
                <line
                  key={deg}
                  x1="180"
                  y1="180"
                  x2="180"
                  y2="122"
                  stroke="#E8E6E1"
                  strokeOpacity="0.35"
                  strokeWidth="3"
                  transform={`rotate(${deg} 180 180)`}
                />
              ))}
              <circle cx="180" cy="180" r="24" fill="#18181C" stroke="#E8E6E1" strokeOpacity="0.25" strokeWidth="1" />
              <circle cx="180" cy="180" r="10" fill="#E85D2A" />
              <circle cx="180" cy="180" r="3.5" fill="#F3F0EA" />
            </g>
          </svg>
        </div>

        {/* 实体谐波齿比 × 转速交互调校盘 */}
        <div
          className="mt-4 flex flex-col gap-2.5 rounded-2xl border border-white/10 bg-[#0C0C10]/90 p-3"
          onPointerEnter={(e) => {
            e.stopPropagation();
            setHovering(false);
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] tracking-[0.12em] text-[#9A9893] uppercase">GEAR RATIO</span>
            <div className="flex items-center gap-1" role="group" aria-label="选择谐波减速齿比">
              {RATIOS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    soundEngine.click();
                    setRatio(r);
                  }}
                  className={cn(
                    'rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition-colors cursor-pointer',
                    ratio === r
                      ? 'bg-[#E85D2A] text-white'
                      : 'border border-white/10 bg-[#18181C] text-[#9A9893] hover:text-[#E8E6E1]',
                  )}
                >
                  1:{r.toFixed(2)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="cad-rpm-slider" className="font-mono text-[10px] tracking-[0.12em] text-[#9A9893] uppercase shrink-0">
              DRIVE RPM
            </label>
            <input
              id="cad-rpm-slider"
              type="range"
              min={12}
              max={96}
              step={6}
              value={rpm}
              onChange={(e) => {
                const v = Number(e.target.value);
                setRpm(v);
                soundEngine.ratchet(v / 6);
              }}
              className="h-1.5 w-full cursor-pointer accent-[#E85D2A]"
            />
            <span className="w-12 text-right font-mono text-[10px] font-bold text-[#E85D2A] tabular-nums">
              {rpm} RPM
            </span>
          </div>
        </div>

        {/* 底部实时公差与扭矩元数据栏 */}
        <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-white/[0.08] pt-3 font-mono text-[10px]">
          <div>
            <span className="block text-[#5C5B57]">TORQUE</span>
            <span className="font-semibold text-[#E8E6E1] tabular-nums">{torqueNm} N·m</span>
          </div>
          <div>
            <span className="block text-[#5C5B57]">RATIO</span>
            <span className="font-semibold text-[#E8E6E1] tabular-nums">1 : {ratio.toFixed(2)} SYNC</span>
          </div>
          <div className="text-right">
            <span className="block text-[#5C5B57]">TOLERANCE</span>
            <span className="font-semibold text-[#E85D2A]">±0.02mm</span>
          </div>
        </div>
      </div>

      <figcaption className="flex items-center justify-between px-1 font-mono text-[11px] text-[#5C5B57]">
        <span>FIG. 01 — HARMONIC DRIVE CALIBRATION</span>
        <span>拨动齿比与转速调校啮合</span>
      </figcaption>
    </figure>
  );
}
