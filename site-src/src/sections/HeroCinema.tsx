import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Command, Cpu, Sparkles } from 'lucide-react';
import { Spotlight } from '@/components/ui/spotlight';
import { SplineScene } from '@/components/ui/splite';
import { ShimmerButton } from '@/components/ui/shimmer-button';
import { SparklesText } from '@/components/ui/sparkles-text';
import { Marquee } from '@/components/ui/marquee';
import { PROFILE, TECH_STACK } from '@/data/portfolio';

export function HeroCinema({ onOpenCmd }: { onOpenCmd: () => void }) {
  const [sjzTime, setSjzTime] = useState('--:--');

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
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#050507] flex flex-col justify-between"
    >
      {/* Aceternity UI Spotlight 剧场斜光束 */}
      <Spotlight className="-top-40 left-0 md:left-48 md:-top-24" fill="#FFB347" />
      <Spotlight className="-top-20 left-1/2 hidden lg:block" fill="#ffffff" />

      {/* 21st.dev serafim/splite 全屏无边框 3D 互动机器人舞台 */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* 摄影棚暖琥珀 + 冷银轮廓背光，让黑曜石碳纤维机器人浮雕般跳脱背景 */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_44%_56%_at_68%_46%,rgba(255,108,56,0.24)_0%,rgba(255,179,71,0.10)_32%,rgba(255,255,255,0.05)_54%,transparent_74%)]" />
        {/* 右侧精密工程微网格光场 */}
        <div
          className="absolute inset-0 opacity-[0.18] [mask-image:radial-gradient(ellipse_55%_60%_at_70%_46%,black_0%,transparent_72%)]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />
      </div>

      <div className="absolute inset-0 z-10 flex items-center justify-end pointer-events-auto">
        <div className="relative h-full w-full lg:w-[66%] xl:w-[62%]">
          <SplineScene scene="./models/robot.splinecode" className="h-full w-full" />
        </div>
        {/* 分层自然暗角：移动端加强下半屏文本对比，桌面端保持左侧柔暗、右侧通透呈现金属与光影细节 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(5,5,7,0.45)_0%,transparent_28%,rgba(5,5,7,0.72)_62%,#050507_100%)] lg:bg-[linear-gradient(90deg,#050507_0%,rgba(5,5,7,0.88)_26%,rgba(5,5,7,0.18)_56%,rgba(5,5,7,0.04)_100%),linear-gradient(180deg,rgba(5,5,7,0.5)_0%,transparent_20%,transparent_76%,#050507_100%)]"
        />
      </div>

      {/* 顶部极简透明影院导航栏 */}
      <header className="relative z-30 w-full border-b border-white/[0.07] bg-[#050507]/45 backdrop-blur-md">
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
            <a href="#robot-lab" className="hover:text-white transition-colors">3D 骨骼与协同</a>
            <a href="#pavilions" className="hover:text-white transition-colors">探索展馆</a>
            <a href="#ai-lab" className="hover:text-white transition-colors">石铁大 AI Lab</a>
            <a href="#roadmap" className="hover:text-white transition-colors">成长时间轴</a>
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
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:border-[#FF5A26]/60 hover:bg-white/10 transition-colors"
            >
              <Command className="h-3.5 w-3.5 text-[#FF5A26]" />
              <span className="font-mono text-[11px]">⌘K</span>
            </button>
          </div>
        </div>
      </header>

      {/* 前景电影海报式排版（pointer-events-none 穿透鼠标，按钮恢复交互） */}
      <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-4 pb-8 pt-16 sm:px-6 lg:px-8 lg:pb-12">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 backdrop-blur-md"
          >
            <Cpu className="h-3.5 w-3.5 text-[#FF5A26]" />
            <span className="font-mono text-[11px] tracking-[0.08em] text-neutral-200">
              {PROFILE.school} · {PROFILE.major}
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
            我是<strong className="font-semibold text-white">任嘉诚</strong>，石家庄铁道大学机械电子工程大一本科生、
            <strong className="font-semibold text-white">石铁大 AI Lab 创始人兼社长</strong>
            。专注大语言模型、AI Agent、Python 开发与自动化工作流，移动鼠标让画面里的 3D 机器人随你转头互动。
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto mt-7 flex flex-col gap-3.5"
          >
            <div className="flex flex-wrap items-center gap-3.5">
              <ShimmerButton
                type="button"
                onClick={() => document.getElementById('pavilions')?.scrollIntoView({ behavior: 'smooth' })}
                shimmerColor="#FFB347"
                background="#111116"
                className="border-white/20 px-6 py-3 text-sm font-semibold shadow-[0_0_32px_rgba(255,90,38,0.22)]"
              >
                <span className="flex items-center gap-2 text-white">
                  <span>开启探索展馆</span>
                  <ArrowUpRight className="h-4 w-4 text-[#FF8C5A]" />
                </span>
              </ShimmerButton>

              <a
                href="#robot-lab"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-5 py-3 text-sm font-medium text-neutral-200 backdrop-blur-md hover:border-[#FF5A26]/50 hover:bg-white/10 hover:text-white transition-all"
              >
                <Sparkles className="h-4 w-4 text-[#FF5A26]" />
                <span>操控 3D 骨骼小人与光束</span>
              </a>
            </div>

            <div className="hidden sm:inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-neutral-400">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FFB347]" />
              <span>MOVE CURSOR TO INTERACT WITH 3D BOT</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* 底部 Magic UI Marquee 无缝技术栈横幅 */}
      <div className="relative z-20 border-t border-white/10 bg-[#07070B]/80 backdrop-blur-md">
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
