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

const DOPAMINE_DOTS = ['bg-[#FF5A36]', 'bg-[#0EA5E9]', 'bg-[#10B981]', 'bg-[#F59E0B]', 'bg-[#8B5CF6]'];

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
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#FAF8F4] text-[#141418] flex flex-col justify-between"
    >
      {/* Aceternity UI Spotlight 柔和珍珠光柱 */}
      <Spotlight className="-top-40 left-0 md:left-44 md:-top-24 opacity-40" fill="#FFE8D6" />

      {/* 底层：通透珍珠白基底 + 轻盈克制多巴胺柔彩光晕 + 精密淡网格 */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_48%_56%_at_76%_24%,rgba(255,90,54,0.11)_0%,transparent_64%),radial-gradient(ellipse_46%_54%_at_64%_68%,rgba(14,165,233,0.10)_0%,transparent_66%),radial-gradient(ellipse_38%_46%_at_22%_80%,rgba(16,185,129,0.08)_0%,transparent_62%)]" />
        <div
          className="absolute inset-0 opacity-[0.45] [mask-image:radial-gradient(ellipse_62%_64%_at_68%_46%,black_0%,transparent_75%)]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(20,20,24,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,20,24,0.045) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />
      </div>

      {/* 主舞台：Three.js 物理折射水晶 × CNC 银铝陀螺 3D 核心（阳光白棚无影台） */}
      <div className="absolute inset-x-0 top-12 h-[44vh] min-h-[295px] lg:inset-0 lg:h-full z-10 flex items-center justify-end pointer-events-auto">
        <div className="relative h-full w-full lg:w-[58%] xl:w-[56%]">
          <HeroPrismCore mode={coreMode} />
        </div>
        {/* 浅色珍珠白柔和衬底渐层：保障左下方文字超高对比度，右半屏 3D 通透呈现 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(250,248,244,0.18)_0%,transparent_22%,rgba(250,248,244,0.88)_72%,#FAF8F4_100%)] lg:bg-[linear-gradient(90deg,#FAF8F4_0%,rgba(250,248,244,0.96)_34%,rgba(250,248,244,0.28)_52%,rgba(250,248,244,0)_74%),linear-gradient(180deg,rgba(250,248,244,0.35)_0%,transparent_18%,transparent_78%,#FAF8F4_100%)]"
        />
      </div>

      {/* 顶部通透白瓷导航栏 */}
      <header className="relative z-30 w-full border-b border-black/[0.07] bg-[#FAF8F4]/78 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#hero" className="flex items-center gap-3 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 bg-white font-display text-sm font-bold text-[#141418] shadow-xs group-hover:border-[#FF5A36]/60 transition-colors">
              R<span className="text-[#FF5A36]">.</span>
            </span>
            <div className="flex flex-col leading-none">
              <span className="font-display text-sm font-bold tracking-tight text-[#141418]">{PROFILE.name}</span>
              <span className="font-mono text-[10px] tracking-[0.18em] text-neutral-500">MECHATRONICS × AI</span>
            </div>
          </a>

          <nav aria-label="主导航" className="hidden md:flex items-center gap-6 text-xs font-medium tracking-wide text-neutral-600">
            <a href="#manifesto" className="hover:text-[#FF5A36] transition-colors">工程宣言</a>
            <a href="#pavilions" className="hover:text-[#0EA5E9] transition-colors">视觉展馆</a>
            <a href="#robot-lab" className="hover:text-[#10B981] transition-colors">3D 实验室</a>
            <a href="#ai-lab" className="hover:text-[#8B5CF6] transition-colors">石铁大 AI Lab</a>
            <a href="#roadmap" className="hover:text-[#F59E0B] transition-colors">成长路线</a>
            <a href="#contact" className="hover:text-[#141418] transition-colors">联系与页脚</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-black/10 bg-white/85 px-3 py-1 font-mono text-[11px] text-neutral-700 tabular-nums shadow-2xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] animate-pulse" />
              <span className="text-neutral-400">SJZ</span>
              <time>{sjzTime}</time>
            </div>
            <button
              type="button"
              onClick={onOpenCmd}
              data-cursor="打开指令集"
              className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/90 px-3 py-1.5 text-xs font-medium text-[#141418] shadow-2xs hover:border-[#FF5A36]/55 hover:bg-white transition-colors cursor-pointer"
            >
              <Command className="h-3.5 w-3.5 text-[#FF5A36]" />
              <span className="font-mono text-[11px]">⌘K</span>
            </button>
          </div>
        </div>
      </header>

      {/* 前景通透大排版 + 右下角白瓷遥测卡 */}
      <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-4 pb-8 pt-24 sm:px-6 lg:px-8 lg:pb-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-black/10 bg-white/90 px-3.5 py-1.5 shadow-sm backdrop-blur-md"
            >
              <Cpu className="h-3.5 w-3.5 text-[#FF5A36]" />
              <span className="font-mono text-[11px] tracking-[0.08em] text-[#27272A]">
                NO. 01 · {PROFILE.school} · {PROFILE.major}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="pb-1 font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-[#141418] sm:text-6xl lg:text-[68px]"
            >
              <span className="block text-[#141418]">
                让精密机械，
              </span>
              <span className="mt-1 flex flex-wrap items-baseline gap-x-2">
                <span className="text-[#141418]">长出</span>
                <SparklesText
                  sparklesCount={5}
                  colors={{ first: '#FF5A36', second: '#0EA5E9' }}
                  className="inline-block px-1.5 text-4xl font-bold sm:text-6xl lg:text-[68px] text-[#FF5A36]"
                >
                  <span className="bg-gradient-to-r from-[#FF5A36] via-[#F59E0B] to-[#8B5CF6] bg-clip-text text-transparent">
                    AI
                  </span>
                </SparklesText>
                <span className="text-[#141418]">的想象力。</span>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 max-w-[520px] text-sm leading-relaxed text-[#3F3F46] sm:text-base sm:leading-7"
            >
              我是<strong className="font-semibold text-[#141418]">{PROFILE.name}</strong>，{PROFILE.school}机械电子工程大一本科生、
              <strong className="font-semibold text-[#141418]">{PROFILE.role}</strong>
              。专注大语言模型、AI Agent、Python 工程与机电融合——试着切换右侧折射棱镜的拆解模式，或拖拽旋转观察机械结构。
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
                  shimmerColor="#38BDF8"
                  background="#141418"
                  className="border-black/15 px-6 py-3 text-sm font-semibold shadow-[0_14px_34px_rgba(20,20,24,0.16)]"
                >
                  <span className="flex items-center gap-2 text-white">
                    <span>开启多巴胺视觉展馆</span>
                    <ArrowUpRight className="h-4 w-4 text-[#FF8C5A]" />
                  </span>
                </ShimmerButton>

                <a
                  href="#robot-lab"
                  data-cursor="进入 3D 实验室"
                  className="inline-flex items-center gap-2 rounded-full border border-black/12 bg-white/90 px-5 py-3 text-sm font-medium text-[#141418] shadow-xs backdrop-blur-md hover:border-[#0EA5E9]/55 hover:bg-white transition-all"
                >
                  <Sparkles className="h-4 w-4 text-[#0EA5E9]" />
                  <span>进入白棚 3D 实验室</span>
                </a>
              </div>

              {/* 首屏专属：RJC-CORE 3D 状态切换胶囊 */}
              <div
                role="group"
                aria-label="首屏 3D 机械核心模式切换"
                className="inline-flex w-fit flex-wrap items-center gap-1 rounded-full border border-black/10 bg-white/88 p-1 shadow-sm backdrop-blur-xl"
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
                          ? 'bg-[#FF5A36] text-white shadow-[0_6px_18px_rgba(255,90,54,0.32)]'
                          : 'text-[#3F3F46] hover:bg-[#FAF8F4] hover:text-[#141418]',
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

          {/* 右下角：白瓷透明光学遥测参数徽标卡 */}
          <div className="hidden lg:flex flex-col gap-2 rounded-2xl border border-black/[0.08] bg-white/82 p-4 shadow-[0_14px_38px_rgba(20,20,24,0.06)] backdrop-blur-xl min-w-[238px]">
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-neutral-500">
              <span>RJC-CORE · SPEC</span>
              <span className="text-[#FF5A36] font-semibold uppercase">{coreMode}</span>
            </div>
            <div className="h-[1px] w-full bg-black/[0.07]" />
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[11px] text-neutral-500">OPTICAL IOR</span>
              <span className="font-mono text-xs font-semibold text-[#141418]">1.58 · DICHROIC</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[11px] text-neutral-500">AI LAB COHORT</span>
              <span className="font-mono text-xs font-semibold text-[#0EA5E9]">120+ MEMBERS</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[11px] text-neutral-500">COORDINATES</span>
              <span className="font-mono text-[10px] text-neutral-600">38.07°N 114.51°E</span>
            </div>
          </div>
        </div>
      </div>

      {/* 底部白瓷 Magic UI Marquee 多巴胺技术栈横幅 */}
      <div className="relative z-20 border-t border-black/[0.07] bg-white/80 backdrop-blur-md">
        <Marquee pauseOnHover className="py-2.5 [--duration:34s] [--gap:2.5rem]">
          {TECH_STACK.map((item, idx) => (
            <div key={item} className="flex items-center gap-6 font-mono text-xs tracking-[0.14em] text-[#27272A] uppercase">
              <span>{item}</span>
              <span className={cn('h-1.5 w-1.5 rounded-full', DOPAMINE_DOTS[idx % DOPAMINE_DOTS.length])} />
            </div>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
