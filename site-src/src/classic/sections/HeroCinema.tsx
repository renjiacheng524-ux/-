import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Command, Cpu, Layers, ScanLine, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { Spotlight } from '@/components/ui/spotlight';
import { SplineScene } from '@/components/ui/splite';
import { ShimmerButton } from '@/components/ui/shimmer-button';
import { SparklesText } from '@/components/ui/sparkles-text';
import { Marquee } from '@/components/ui/marquee';
import { PROFILE, TECH_STACK } from '@/data/portfolio';
import { soundEngine } from '@/classic/lib/sound';
import { cn } from '@/lib/utils';

import { EditionLink } from '@/components/EditionLink';

export type StudioLightMode = 'studio' | 'copper' | 'telemetry';

const LIGHT_MODES: { id: StudioLightMode; label: string; en: string }[] = [
  { id: 'studio', label: '棚拍轮廓', en: 'RIM' },
  { id: 'copper', label: '铜橙逆光', en: 'FORGE' },
  { id: 'telemetry', label: '光学标定', en: 'CAL' },
];

export function HeroCinema({
  onOpenCmd,
  xrayMode,
  onToggleXray,
  muted,
  onToggleMute,
  studioLight,
  onStudioLightChange,
}: {
  onOpenCmd: () => void;
  xrayMode: boolean;
  onToggleXray: () => void;
  muted: boolean;
  onToggleMute: () => void;
  studioLight: StudioLightMode;
  onStudioLightChange: (m: StudioLightMode) => void;
}) {
  const [sjzTime, setSjzTime] = useState('--:--');
  const [calibrating, setCalibrating] = useState(false);
  const [ctaEngaged, setCtaEngaged] = useState(false);
  const [telemetry, setTelemetry] = useState({ theta: 18, r: 240, omega: '0.00' });
  const prevRef = useRef<{ theta: number; ts: number }>({ theta: 18, ts: 0 });
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const update = () => {
      try {
        setSjzTime(
          new Intl.DateTimeFormat('zh-CN', {
            timeZone: 'Asia/Shanghai',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          }).format(new Date()),
        );
      } catch {
        const d = new Date();
        setSjzTime(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
      }
    };
    update();
    const timer = window.setInterval(update, 15000);
    return () => window.clearInterval(timer);
  }, []);

  // 进站 0.8s 精密冷启动激光校准扫瞄（prefers-reduced-motion 自动跳过）
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    setCalibrating(true);
    const t = window.setTimeout(() => setCalibrating(false), 820);
    return () => window.clearTimeout(t);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.42;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const theta = Math.round(((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360);
    const r = Math.round(Math.hypot(dx, dy));
    const now = performance.now();
    const dt = Math.max(16, now - prevRef.current.ts);
    const dTheta = Math.abs(theta - prevRef.current.theta);
    const omega = Math.min(9.99, ((dTheta * Math.PI) / 180) / (dt * 0.001)).toFixed(2);
    prevRef.current = { theta, ts: now };
    setTelemetry({ theta, r, omega });
  };

  const backlightGradient =
    studioLight === 'copper'
      ? 'bg-[radial-gradient(ellipse_40%_54%_at_50%_40%,rgba(232,93,42,0.56)_0%,rgba(244,123,78,0.24)_38%,rgba(9,9,11,0)_74%),radial-gradient(ellipse_28%_24%_at_50%_62%,rgba(232,93,42,0.16)_0%,transparent_72%)]'
      : studioLight === 'telemetry'
        ? 'bg-[radial-gradient(ellipse_38%_52%_at_50%_40%,rgba(232,230,225,0.40)_0%,rgba(243,240,234,0.16)_44%,rgba(9,9,11,0)_74%),radial-gradient(ellipse_28%_24%_at_50%_62%,rgba(243,240,234,0.10)_0%,transparent_72%)]'
        : 'bg-[radial-gradient(ellipse_40%_54%_at_50%_40%,rgba(243,240,234,0.44)_0%,rgba(232,93,42,0.22)_38%,rgba(161,161,170,0.08)_58%,transparent_76%),radial-gradient(ellipse_28%_24%_at_50%_62%,rgba(243,240,234,0.10)_0%,transparent_72%)]';

  const splineFilter =
    studioLight === 'copper'
      ? 'brightness(1.22) contrast(1.10) saturate(1.12)'
      : studioLight === 'telemetry'
        ? 'brightness(1.24) contrast(1.14) grayscale(0.2)'
        : 'brightness(1.18) contrast(1.08)';

  return (
    <section
      ref={sectionRef}
      id="hero"
      onMouseMove={handleMouseMove}
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#09090B] text-[#E8E6E1] flex flex-col justify-between"
    >
      {/* 0.8s 冷启动光学标定激光束 */}
      {calibrating && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[80] animate-laser-sweep"
        >
          <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#E85D2A] to-transparent shadow-[0_0_24px_rgba(232,93,42,0.95)]" />
          <div className="h-20 w-full bg-gradient-to-b from-[#E85D2A]/16 to-transparent" />
        </div>
      )}

      {/* Aceternity Spotlight 斜束剧场顶灯 */}
      <Spotlight className="-top-40 left-0 md:left-48 md:-top-24 opacity-70" fill="#F3F0EA" />
      <Spotlight className="-top-28 left-1/2 hidden lg:block opacity-50" fill="#E85D2A" />

      {/* z-0 摄影棚轮廓柔光箱 + Leica 精密同心取景器微网格 */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div
          className={cn(
            'absolute inset-0 transition-all duration-500',
            backlightGradient,
            ctaEngaged ? 'scale-[1.06] opacity-100' : 'scale-100 opacity-90',
          )}
        />
        {/* 精密工程基准网纹 + 取景器同心测距准星环 */}
        <div
          className={cn(
            'absolute inset-0 [mask-image:radial-gradient(ellipse_56%_62%_at_50%_42%,black_0%,transparent_76%)] transition-opacity duration-300',
            studioLight === 'telemetry' || xrayMode ? 'opacity-[0.34]' : 'opacity-[0.14]',
          )}
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(243,240,234,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(243,240,234,0.16) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 800"
          className={cn(
            'absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 w-[780px] h-[780px] transition-opacity duration-500',
            ctaEngaged || studioLight === 'telemetry' ? 'opacity-45' : 'opacity-20',
          )}
        >
          <circle cx="600" cy="400" r="220" fill="none" stroke="#F3F0EA" strokeOpacity="0.22" strokeDasharray="4 6" />
          <circle
            cx="600"
            cy="400"
            r="300"
            fill="none"
            stroke={ctaEngaged ? '#E85D2A' : '#F3F0EA'}
            strokeOpacity={ctaEngaged ? 0.52 : 0.16}
            strokeWidth="1"
          />
          <line x1="250" y1="400" x2="290" y2="400" stroke="#E85D2A" strokeOpacity="0.65" />
          <line x1="910" y1="400" x2="950" y2="400" stroke="#E85D2A" strokeOpacity="0.65" />
          <line x1="600" y1="70" x2="600" y2="105" stroke="#E85D2A" strokeOpacity="0.65" />
        </svg>
      </div>

      {/* z-10 21st.dev Spline 3D 黑曜石追视雕塑机器人（全视口居中主角） */}
      <div className="absolute inset-x-0 top-12 h-[44vh] min-h-[290px] lg:inset-0 lg:h-full z-10 flex items-center justify-center pointer-events-auto">
        <div
          className="relative h-full w-full max-w-[1160px] transition-[filter] duration-500"
          style={{ filter: splineFilter }}
        >
          <SplineScene scene="./models/robot.splinecode" poster="./models/robot-preview.webp" className="h-full w-full" />
        </div>
        {/* 仅对底部三分之一排版带做柔和压暗融合，绝对保留上部机器人头肩完整轮廓光 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(9,9,11,0.34)_0%,transparent_18%,transparent_54%,rgba(9,9,11,0.82)_80%,#09090B_100%)] lg:bg-[linear-gradient(180deg,rgba(9,9,11,0.42)_0%,transparent_16%,transparent_58%,rgba(9,9,11,0.78)_80%,#09090B_100%),radial-gradient(ellipse_80%_75%_at_50%_42%,transparent_50%,#09090B_100%)]"
        />
      </div>

      {/* HUD 顶部实体硬件控制台（取代传统平庸菜单栏） */}
      <header className="classic-header relative z-30 w-full border-b border-white/[0.07] bg-[#09090B]/70 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#hero" onClick={() => soundEngine.click()} className="flex items-center gap-2.5 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-[#111114] font-display text-sm font-bold text-[#E8E6E1] group-hover:border-[#E85D2A]/70 transition-colors">
              R<span className="text-[#E85D2A]">.</span>
            </span>
            <div className="flex flex-col leading-none">
              <span className="font-display text-sm font-bold tracking-tight text-[#E8E6E1]">{PROFILE.name}</span>
              <span className="font-mono text-[9px] tracking-[0.18em] text-[#9A9893]">RJC-01 CONSOLE</span>
            </div>
          </a>

          <nav aria-label="主导航" className="hidden xl:flex items-center gap-5 text-[11px] font-mono tracking-[0.06em] text-[#9A9893]">
            <a href="#manifesto" onClick={() => soundEngine.click()} className="hover:text-[#E8E6E1] transition-colors">01/宣言</a>
            <a href="#pavilions" onClick={() => soundEngine.click()} className="hover:text-[#E8E6E1] transition-colors">02/展馆</a>
            <a href="#robot-lab" onClick={() => soundEngine.click()} className="hover:text-[#E8E6E1] transition-colors">03/骨骼</a>
            <a href="#ai-lab" onClick={() => soundEngine.click()} className="hover:text-[#E8E6E1] transition-colors">04/AI LAB</a>
            <a href="#roadmap" onClick={() => soundEngine.click()} className="hover:text-[#E8E6E1] transition-colors">05/路线</a>
            <a href="#contact" onClick={() => soundEngine.click()} className="hover:text-[#E8E6E1] transition-colors">06/铭牌</a>
          </nav>

          {/* 右上硬件开关组：SJZ 时钟 + X-Ray 实体拨杆 + Web Audio 静音拨键 + RJC-OS ⌘K */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="hidden md:flex items-center gap-2 rounded-full border border-white/10 bg-[#111114]/90 px-2.5 py-1 font-mono text-[10px] text-[#9A9893] tabular-nums">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E85D2A] animate-pulse" />
              <span className="text-[#5C5B57]">SJZ</span>
              <time className="text-[#E8E6E1]">{sjzTime}</time>
            </div>

            <EditionLink to="express" />
            <button
              type="button"
              data-xray-toggle=""
              aria-label="切换工程蓝图"
              data-cursor="切换工程蓝图"
              onClick={onToggleXray}
              aria-pressed={xrayMode}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 sm:px-3 py-1 font-mono text-[10px] tracking-[0.08em] transition-all cursor-pointer',
                xrayMode
                  ? 'border-[#E85D2A] bg-[#E85D2A] text-white font-semibold shadow-[0_0_16px_rgba(232,93,42,0.5)]'
                  : 'border-white/15 bg-[#111114]/90 text-[#E8E6E1] hover:border-[#E85D2A]/60',
              )}
            >
              <ScanLine className="h-3 w-3" />
              <span>X-RAY</span>
              <span className="hidden sm:inline opacity-70">[X]</span>
            </button>

            <button
              type="button"
              data-sound-toggle=""
              data-cursor={muted ? '开启机械音效' : '静音'}
              onClick={onToggleMute}
              aria-label={muted ? '开启硬件交互音效' : '静音硬件交互音效'}
              aria-pressed={!muted}
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors cursor-pointer',
                muted
                  ? 'border-white/10 bg-[#111114]/80 text-[#5C5B57] hover:text-[#9A9893]'
                  : 'border-white/15 bg-[#111114]/90 text-[#E8E6E1] hover:border-[#E85D2A]/60',
              )}
            >
              {muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3 text-[#E85D2A]" />}
              <span className="hidden sm:inline">{muted ? 'MUTE' : 'SFX'}</span>
            </button>

            <button
              type="button"
              data-cursor="打开 RJC-OS 终端"
              aria-label="打开终端"
              onClick={() => {
                soundEngine.click();
                onOpenCmd();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#111114]/90 px-2.5 sm:px-3 py-1 text-[11px] font-medium text-[#E8E6E1] hover:border-[#E85D2A]/65 transition-colors cursor-pointer"
            >
              <Command className="h-3 w-3 text-[#E85D2A]" />
              <span className="font-mono text-[10px]">⌘K</span>
            </button>
          </div>
        </div>
      </header>

      {/* 左右两侧 Leica 取景器遥测轨道（桌面端 lg+，严格限定在 #hero 内绝不漂移遮挡后续章节） */}
      <div
        aria-hidden="true"
        data-cad-box=""
        data-cad-tag="HUD // GAZE"
        className="pointer-events-none hidden lg:flex absolute left-6 top-1/2 -translate-y-1/2 z-20 flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#09090B]/74 px-3 py-3.5 font-mono text-[10px] text-[#9A9893] backdrop-blur-md"
      >
        <div className="flex items-center gap-1.5 text-[#E85D2A]">
          <span className={cn('h-1.5 w-1.5 rounded-full bg-[#E85D2A]', ctaEngaged && 'animate-ping')} />
          <span>{ctaEngaged ? 'OPTICS LOCK' : 'GAZE TRACK'}</span>
        </div>
        <div className="space-y-1 border-t border-white/[0.08] pt-2 tabular-nums">
          <div className="flex justify-between gap-4">
            <span className="text-[#5C5B57]">θ</span>
            <span className="text-[#E8E6E1]">{String(telemetry.theta).padStart(3, '0')}°</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#5C5B57]">r</span>
            <span className="text-[#E8E6E1]">{telemetry.r}px</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#5C5B57]">ω</span>
            <span className="text-[#E8E6E1]">{telemetry.omega}r/s</span>
          </div>
        </div>
        <div className="border-t border-white/[0.08] pt-2 text-[9px] text-[#5C5B57]">
          38.07°N<br />114.51°E
        </div>
      </div>

      {/* 桌面右侧：3 档棚拍轮廓光控制台 */}
      <div
        data-cad-box=""
        data-cad-tag="LIGHT // STUDIO"
        className="hidden lg:flex absolute right-6 top-1/2 -translate-y-1/2 z-20 flex-col gap-1.5 rounded-2xl border border-white/10 bg-[#111114]/82 p-1.5 backdrop-blur-md"
        role="group"
        aria-label="调节首屏棚拍轮廓光"
        onMouseEnter={() => setCtaEngaged(true)}
        onMouseLeave={() => setCtaEngaged(false)}
      >
        <span className="px-2 pt-1 pb-0.5 font-mono text-[9px] tracking-[0.14em] text-[#5C5B57] uppercase">
          STUDIO LIGHT
        </span>
        {LIGHT_MODES.map((m) => {
          const active = studioLight === m.id;
          return (
            <button
              key={m.id}
              type="button"
              data-studio-light={m.id}
              data-cursor={m.label}
              onClick={() => {
                soundEngine.relay(m.id !== 'studio');
                onStudioLightChange(m.id);
              }}
              className={cn(
                'flex items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-[11px] font-mono transition-all cursor-pointer',
                active
                  ? 'bg-[#E85D2A] text-white font-semibold shadow-[0_6px_18px_rgba(232,93,42,0.35)]'
                  : 'text-[#9A9893] hover:bg-white/[0.06] hover:text-[#E8E6E1]',
              )}
            >
              <span>{m.label}</span>
              <span className="text-[9px] opacity-75">{m.en}</span>
            </button>
          );
        })}
      </div>

      {/* z-20 底部下三分之一：高对比排版 + CTA（居中机器人头肩完整让路） */}
      <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-4 pb-6 pt-[46vh] sm:px-6 lg:px-8 lg:pb-8 lg:pt-0">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#111114]/88 px-3 py-1 backdrop-blur-md"
            >
              <Cpu className="h-3.5 w-3.5 text-[#E85D2A]" />
              <span className="font-mono text-[10px] tracking-[0.08em] text-[#E8E6E1]">
                UNIT RJC-01 · {PROFILE.school} · {PROFILE.major}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-3xl font-bold leading-[1.06] tracking-[-0.03em] text-[#E8E6E1] sm:text-5xl lg:text-[58px]"
            >
              <span className="block">让精密机械，</span>
              <span className="mt-1 flex flex-wrap items-baseline gap-x-2">
                <span>长出</span>
                <SparklesText
                  sparklesCount={3}
                  colors={{ first: '#E85D2A', second: '#F3F0EA' }}
                  className="inline-block px-1 text-3xl font-bold sm:text-5xl lg:text-[58px] text-[#E85D2A]"
                >
                  <span className="bg-gradient-to-r from-[#E85D2A] via-[#F47B4E] to-[#E85D2A] bg-clip-text text-transparent">
                    AI
                  </span>
                </SparklesText>
                <span>的想象力。</span>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 max-w-[520px] text-xs leading-relaxed text-[#9A9893] sm:text-sm sm:leading-6"
            >
              我是<strong className="font-semibold text-[#E8E6E1]">{PROFILE.name}</strong>，{PROFILE.school}机械电子工程大一本科生、
              <strong className="font-semibold text-[#E8E6E1]">{PROFILE.role}</strong>
              。移动指针看黑曜石 3D 雕塑转头追视；按 <kbd className="rounded border border-white/20 bg-white/10 px-1 py-0.2 font-mono text-[10px] text-[#F3F0EA]">X</kbd> 一键透视整站 CAD 蓝图。
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onMouseEnter={() => setCtaEngaged(true)}
            onMouseLeave={() => setCtaEngaged(false)}
            className="pointer-events-auto flex flex-col gap-3 lg:items-end"
          >
            <div className="flex flex-wrap items-center gap-3">
              <ShimmerButton
                type="button"
                data-cursor="开启装置展馆"
                onClick={() => {
                  soundEngine.click();
                  document.getElementById('pavilions')?.scrollIntoView({ behavior: 'smooth' });
                }}
                shimmerColor="#FAF8F4"
                background="#E85D2A"
                className="border-white/15 px-5 py-2.5 text-xs sm:text-sm font-semibold shadow-[0_12px_32px_rgba(232,93,42,0.34)]"
              >
                <span className="flex items-center gap-2 text-white">
                  <span>开启装置展馆</span>
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </ShimmerButton>

              <a
                href="#robot-lab"
                data-cursor="3D 控制台"
                onClick={() => soundEngine.click()}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#111114]/90 px-4 py-2.5 text-xs sm:text-sm font-medium text-[#E8E6E1] hover:border-[#E85D2A]/60 transition-all backdrop-blur-md"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#E85D2A]" />
                <span>进入 3D 控制台</span>
              </a>
            </div>

            {/* 移动端灯光切换 + 桌面遥测胶囊 */}
            <div className="flex lg:hidden items-center gap-1.5 rounded-full border border-white/12 bg-[#111114]/90 p-1 w-fit">
              <Layers className="ml-2 h-3 w-3 text-[#E85D2A]" />
              {LIGHT_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  data-studio-light={m.id}
                  onClick={() => {
                    soundEngine.relay(m.id !== 'studio');
                    onStudioLightChange(m.id);
                  }}
                  className={cn(
                    'rounded-full px-2.5 py-1 font-mono text-[10px] transition-colors cursor-pointer',
                    studioLight === m.id ? 'bg-[#E85D2A] text-white font-semibold' : 'text-[#9A9893]',
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div
              data-cad-box=""
              data-cad-tag="SPEC // UNIT-01"
              className="hidden lg:flex items-center gap-3 rounded-full border border-white/10 bg-[#111114]/82 px-3.5 py-1.5 font-mono text-[10px] text-[#9A9893] backdrop-blur-md"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#E85D2A]" />
              <span>CHASSIS: CARBON / CHROME</span>
              <span className="text-[#5C5B57]">·</span>
              <span className="text-[#E8E6E1]">{ctaEngaged ? 'OPTICS LOCKED' : 'LIVE CURSOR GAZE'}</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* 底部连续滚动工业技术跑马灯 */}
      <div className="relative z-20 border-t border-white/[0.08] bg-[#0D0D10]/92 backdrop-blur-md">
        <Marquee pauseOnHover className="py-2 [--duration:34s] [--gap:1.5rem]">
          {TECH_STACK.map((item) => (
            <div key={item} className="flex items-center gap-6">
              <span className="font-mono text-[11px] tracking-[0.16em] text-[#9A9893] uppercase">{item}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#E85D2A]" />
            </div>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
