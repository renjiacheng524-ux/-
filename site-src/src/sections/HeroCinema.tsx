import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Box, Command, Cpu, Layers, ScanLine, Sparkles } from 'lucide-react';
import { Spotlight } from '@/components/ui/spotlight';
import { ShimmerButton } from '@/components/ui/shimmer-button';
import { SparklesText } from '@/components/ui/sparkles-text';
import { Marquee } from '@/components/ui/marquee';
import { HeroPrismCore, type HeroCoreMode } from '@/components/HeroPrismCore';
import { PROFILE, TECH_STACK } from '@/data/portfolio';
import { cn } from '@/lib/utils';

const CORE_MODES: { id: HeroCoreMode; label: string; en: string; icon: React.ReactNode }[] = [
  { id: 'assemble', label: '精密合体', en: 'ASSEMBLE', icon: <Box className="h-3.5 w-3.5" /> },
  { id: 'explode', label: '爆炸拆解', en: 'EXPLODE', icon: <Layers className="h-3.5 w-3.5" /> },
  { id: 'xray', label: '工程线框', en: 'X-RAY', icon: <ScanLine className="h-3.5 w-3.5" /> },
];

export function HeroCinema({ onOpenCmd }: { onOpenCmd: () => void }) {
  const [sjzTime, setSjzTime] = useState('--:--');
  const [coreMode, setCoreMode] = useState<HeroCoreMode>('assemble');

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

  return (
    <section
      id="hero"
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#040407] flex flex-col justify-between"
    >
      {/* Aceternity UI Spotlight 剧场斜光 */}
      <Spotlight className="-top-40 left-0 md:left-44 md:-top-24" fill="#FFB347" />
      <Spotlight className="-top-24 left-1/2 hidden lg:block" fill="#ffffff" />

      {/* 底层：摄影棚暖铜背光与建筑测绘网格 */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_48%_58%_at_70%_46%,rgba(255,90,38,0.22)_0%,rgba(255,179,71,0.09)_36%,rgba(125,211,252,0.04)_58%,transparent_76%)]" />
        <div
          className="absolute inset-0 opacity-[0.16] [mask-image:radial-gradient(ellipse_58%_62%_at_70%_46%,black_0%,transparent_72%)]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />
      </div>

      {/* 主舞台：Three.js 物理折射水晶 × CNC 钛金陀螺 3D 核心（桌面右侧全高，移动端上半屏居中） */}
      <div className="absolute inset-x-0 top-12 h-[54vh] lg:inset-0 lg:h-full z-10 flex items-center justify-end pointer-events-auto">
        <div className="relative h-full w-full lg:w-[66%] xl:w-[62%]">
          <HeroPrismCore mode={coreMode} />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(4,4,7,0.35)_0%,transparent_24%,rgba(4,4,7,0.8)_68%,#040407_100%)] lg:bg-[linear-gradient(90deg,#040407_0%,rgba(4,4,7,0.88)_25%,rgba(4,4,7,0.14)_56%,rgba(4,4,7,0.02)_100%),linear-gradient(180deg,rgba(4,4,7,0.45)_0%,transparent_18%,transparent_78%,#040407_100%)]"
        />
      </div>

      {/* 顶部极简透明导航栏 */}
      <header className="relative z-30 w-full border-b border-white/[0.07] bg-[#040407]/50 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#hero" className="flex items-center gap-3 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 font-display text-sm font-bold text-white group-hover:border-[#FF5A26]/60 transition-colors">
              R<span className="text-[#FF5A26]">.</span>
            </span>
            <div className="flex flex-col leading-none">
              <span className="font-display text-sm font-bold tracking-tight text-white">{PROFILE.name}</span>
              <span className="font-mono text-[10px] tracking-[0.18em] text-neutral-400">MECHATRONICS × AI</span>
            </div>
          </a>

          <nav aria-label="主导航" className="hidden md:flex items-center gap-6 text-xs font-medium tracking-wide text-neutral-400">
            <a href="#manifesto" className="hover:text-white transition-colors">工程宣言</a>
            <a href="#pavilions" className="hover:text-white transition-colors">视觉展馆</a>
            <a href="#robot-lab" className="hover:text-white transition-colors">3D 实验室</a>
            <a href="#ai-lab" className="hover:text-white transition-colors">石铁大 AI Lab</a>
            <a href="#roadmap" className="hover:text-white transition-colors">成长路线</a>
            <a href="#contact" className="hover:text-white transition-colors">联系与页脚</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-neutral-300 tabular-nums">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A26] animate-pulse" />
              <span className="text-neutral-500">SJZ</span>
              <time>{sjzTime}</time>
            </div>
            <button
              type="button"
              onClick={onOpenCmd}
              data-cursor="打开指令集"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:border-[#FF5A26]/60 hover:bg-white/10 transition-colors"
            >
              <Command className="h-3.5 w-3.5 text-[#FF5A26]" />
              <span className="font-mono text-[11px]">⌘K</span>
            </button>
          </div>
        </div>
      </header>

      {/* 前景电影海报式排版 + 右下角实时核心参数标牌 */}
      <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-4 pb-8 pt-24 sm:px-6 lg:px-8 lg:pb-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-black/60 px-3.5 py-1.5 backdrop-blur-md"
            >
              <Cpu className="h-3.5 w-3.5 text-[#FF5A26]" />
              <span className="font-mono text-[11px] tracking-[0.08em] text-neutral-200">
                NO. 01 · {PROFILE.school} · {PROFILE.major}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="pb-1 font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-white sm:text-6xl lg:text-[68px]"
            >
              <span className="block bg-gradient-to-b from-white via-neutral-100 to-neutral-400 bg-clip-text text-transparent">
                让精密机械，
              </span>
              <span className="mt-1 flex flex-wrap items-baseline gap-x-2">
                <span className="bg-gradient-to-b from-white via-neutral-100 to-neutral-400 bg-clip-text text-transparent">
                  长出
                </span>
                <SparklesText
                  sparklesCount={8}
                  colors={{ first: '#FF5A26', second: '#FFB347' }}
                  className="inline-block px-1.5 text-4xl font-bold sm:text-6xl lg:text-[68px] text-[#FF8C5A]"
                >
                  AI
                </SparklesText>
                <span className="bg-gradient-to-b from-white via-neutral-100 to-neutral-400 bg-clip-text text-transparent">
                  的想象力。
                </span>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 max-w-xl text-sm leading-relaxed text-neutral-300 sm:text-base sm:leading-7"
            >
              我是<strong className="font-semibold text-white">{PROFILE.name}</strong>，{PROFILE.school}机械电子工程大一本科生、
              <strong className="font-semibold text-white">{PROFILE.role}</strong>
              。专注大语言模型、AI Agent、Python 工程与机电融合——试着切换右侧折射机械核心的拆解模式，或拖拽旋转观察结构。
            </motion.p>

            {/* 主次 CTA + 首屏 3D 核心交互切换 */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto mt-6 flex flex-col gap-3.5"
            >
              <div className="flex flex-wrap items-center gap-3.5">
                <ShimmerButton
                  type="button"
                  data-cursor="浏览展馆"
                  onClick={() => document.getElementById('pavilions')?.scrollIntoView({ behavior: 'smooth' })}
                  shimmerColor="#FFB347"
                  background="#111116"
                  className="border-white/20 px-6 py-3 text-sm font-semibold shadow-[0_0_32px_rgba(255,90,38,0.22)]"
                >
                  <span className="flex items-center gap-2 text-white">
                    <span>开启视觉展馆</span>
                    <ArrowUpRight className="h-4 w-4 text-[#FF8C5A]" />
                  </span>
                </ShimmerButton>

                <a
                  href="#robot-lab"
                  data-cursor="进入 3D 实验室"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-5 py-3 text-sm font-medium text-neutral-200 backdrop-blur-md hover:border-[#FF5A26]/50 hover:bg-white/10 hover:text-white transition-all"
                >
                  <Sparkles className="h-4 w-4 text-[#FF5A26]" />
                  <span>进入双引擎 3D 实验室</span>
                </a>
              </div>

              {/* 首屏专属：RJC-CORE 3D 状态切换胶囊 */}
              <div
                role="group"
                aria-label="首屏 3D 机械核心模式切换"
                className="inline-flex w-fit flex-wrap items-center gap-1 rounded-full border border-white/15 bg-[#09090D]/80 p-1 backdrop-blur-xl"
              >
                {CORE_MODES.map((m) => {
                  const active = coreMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      data-hero-mode={m.id}
                      data-cursor={m.label}
                      onClick={() => setCoreMode(m.id)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer',
                        active
                          ? 'bg-[#FF5A26] text-white shadow-[0_0_20px_rgba(255,90,38,0.45)]'
                          : 'text-neutral-300 hover:bg-white/5 hover:text-white',
                      )}
                    >
                      {m.icon}
                      <span>{m.label}</span>
                      <span className="hidden sm:inline font-mono text-[10px] opacity-75">{m.en}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>

          {/* 右下角：建筑感光学遥测参数徽标卡（平衡右侧画面纵深） */}
          <div className="hidden lg:flex flex-col gap-2 rounded-2xl border border-white/12 bg-[#08080C]/72 p-4 backdrop-blur-xl min-w-[238px]">
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-neutral-400">
              <span>RJC-CORE · SPEC</span>
              <span className="text-[#FF8C5A] uppercase">{coreMode}</span>
            </div>
            <div className="h-[1px] w-full bg-white/10" />
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[11px] text-neutral-400">OPTICAL IOR</span>
              <span className="font-mono text-xs font-semibold text-white">1.48 · CAUSTIC</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[11px] text-neutral-400">AI LAB COHORT</span>
              <span className="font-mono text-xs font-semibold text-[#FFB347]">120+ MEMBERS</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[11px] text-neutral-400">COORDINATES</span>
              <span className="font-mono text-[10px] text-neutral-300">38.07°N 114.51°E</span>
            </div>
          </div>
        </div>
      </div>

      {/* 底部 Magic UI Marquee 无缝技术栈横幅 */}
      <div className="relative z-20 border-t border-white/10 bg-[#06060A]/85 backdrop-blur-md">
        <Marquee pauseOnHover className="py-2.5 [--duration:34s] [--gap:2.5rem]">
          {TECH_STACK.map((item) => (
            <div key={item} className="flex items-center gap-6 font-mono text-xs tracking-[0.14em] text-neutral-300 uppercase">
              <span>{item}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A26]" />
            </div>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
