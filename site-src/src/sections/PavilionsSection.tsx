import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Bot, Cog, Cpu, Sparkles, Terminal, X } from 'lucide-react';
import { CardBody, CardContainer, CardItem } from '@/components/ui/3d-card';
import { MagicCard } from '@/components/ui/magic-card';
import { BorderBeam } from '@/components/ui/border-beam';
import { BlurFade } from '@/components/ui/blur-fade';
import { PavilionArtCanvas, type CanvasPointer, type PavilionVisualId } from '@/components/PavilionArtCanvas';
import { PAVILIONS, type PavilionItem } from '@/data/portfolio';
import { soundEngine } from '@/lib/sound';

const ICON_MAP: Record<string, React.ReactNode> = {
  agent: <Bot className="h-6 w-6 text-[#E85D2A]" />,
  mech: <Cog className="h-6 w-6 text-[#E8E6E1]" />,
  python: <Terminal className="h-5 w-5 text-[#E85D2A]" />,
  llm: <Sparkles className="h-5 w-5 text-[#E8E6E1]" />,
  workflow: <Cpu className="h-5 w-5 text-[#E8E6E1]" />,
};

export function PavilionsSection() {
  const opener = useRef<HTMLElement | null>(null);
  const [activeItem, setActiveItem] = useState<PavilionItem | null>(null);
  const [pointers, setPointers] = useState<Record<string, CanvasPointer>>({});
  const featured = PAVILIONS.filter((p) => p.featured);
  const rest = PAVILIONS.filter((p) => !p.featured);

  const handleMove = (id: string, e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / rect.height));
    setPointers((prev) => ({ ...prev, [id]: { x, y, active: true } }));
  };

  const handleLeave = (id: string) => {
    setPointers((prev) => ({ ...prev, [id]: { x: 0.55, y: 0.44, active: false } }));
  };

  return (
    <section
      id="pavilions"
      className="relative bg-[#09090B] text-[#E8E6E1] py-20 sm:py-28 border-b border-white/[0.08]"
      aria-labelledby="pavilionsHeading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BlurFade inView>
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#E85D2A] uppercase font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E85D2A]" />
                <span>02 / EXPLORATIONS</span>
              </div>
              <h2
                id="pavilionsHeading"
                className="mt-3 font-display text-3xl font-bold tracking-tight text-[#E8E6E1] sm:text-5xl"
              >
                我在探索的五个方向
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#9A9893] sm:text-base">
              从多智能体协作到机电控制，点开卡片，看看我在课堂和社团里尝试过什么。
            </p>
          </div>
        </BlurFade>

        {/* 上排 2 大主线展馆：Aceternity 3D Card + 黑曜线稿装置 + 铜橙 BorderBeam */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {featured.map((item, idx) => (
            <CardContainer key={item.id} containerClassName="py-0 w-full" className="w-full">
              <CardBody
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    opener.current = e.currentTarget;
                    setActiveItem(item);
                  }
                }}
                data-cad-box=""
                data-cad-tag={`MOD-0${idx + 1} // ACTIVE`}
                data-pavilion={item.id}
                data-cursor="展开装置笔记"
                onPointerMove={(e) => handleMove(item.id, e)}
                onPointerLeave={() => handleLeave(item.id)}
                onClick={(e) => {
                  soundEngine.click();
                  opener.current = e.currentTarget;
                  setActiveItem(item);
                }}
                className="relative group/card flex flex-col justify-between min-h-[380px] sm:min-h-[420px] h-auto w-full overflow-hidden rounded-3xl border border-white/[0.09] bg-[#111114] p-7 sm:p-8 shadow-[0_24px_65px_rgba(0,0,0,0.45)] cursor-pointer hover:border-[#E85D2A]/55 transition-colors"
              >
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
                  <PavilionArtCanvas variant={item.id as PavilionVisualId} pointer={pointers[item.id]} />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,12,15,0.1)_0%,rgba(12,12,15,0.62)_50%,rgba(17,17,20,0.96)_86%,#111114_100%)]" />
                </div>

                <BorderBeam size={150} duration={8} delay={idx * 2} colorFrom="#E85D2A" colorTo="#9A9893" />

                <div className="relative z-10 flex items-center justify-between gap-4">
                  <CardItem
                    translateZ="50"
                    className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/12 bg-[#18181C]/90 backdrop-blur-md"
                  >
                    {ICON_MAP[item.id]}
                  </CardItem>
                  <CardItem
                    translateZ="35"
                    className="rounded-full border border-white/12 bg-[#18181C]/90 px-3 py-1 font-mono text-[11px] font-medium text-[#E8E6E1] backdrop-blur-md"
                  >
                    {item.index} · {item.badge}
                  </CardItem>
                </div>

                <div className="relative z-10 mt-16">
                  <CardItem
                    translateZ="60"
                    className="font-display text-2xl font-bold text-[#E8E6E1] sm:text-3xl"
                  >
                    {item.title}
                  </CardItem>

                  <CardItem
                    translateZ="45"
                    as="p"
                    className="mt-3 text-sm leading-relaxed text-[#9A9893] sm:text-base"
                  >
                    {item.subtitle}
                  </CardItem>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
                    <CardItem translateZ="40" className="flex flex-wrap gap-2">
                      {item.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-white/10 bg-[#18181C] px-2.5 py-1 font-mono text-[11px] text-[#D4D2CD]"
                        >
                          {t}
                        </span>
                      ))}
                    </CardItem>

                    <CardItem
                      translateZ="55"
                      className="inline-flex items-center gap-1 font-mono text-xs text-[#E85D2A] font-semibold"
                    >
                      <span>展开笔记</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </CardItem>
                  </div>
                </div>
              </CardBody>
            </CardContainer>
          ))}
        </div>

        {/* 下排 3 大核心展馆：顶部嵌入交互式建筑光学视窗 + MagicCard */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {rest.map((item, idx) => (
            <MagicCard
              key={item.id}
              gradientFrom="#E85D2A"
              gradientTo="#9A9893"
              gradientColor="rgba(232, 93, 42, 0.08)"
              gradientSize={240}
              className="rounded-3xl shadow-[0_18px_48px_rgba(0,0,0,0.4)]"
            >
              <button
                type="button"
                data-cad-box=""
                data-cad-tag={`MOD-0${idx + 3} // INTERACT`}
                data-pavilion={item.id}
                data-cursor={item.id === 'python' ? 'CV 目标锁定' : '交互视窗'}
                onPointerMove={(e) => handleMove(item.id, e)}
                onPointerLeave={() => handleLeave(item.id)}
                onClick={(e) => {
                  soundEngine.click();
                  opener.current = e.currentTarget;
                  setActiveItem(item);
                }}
                className="group flex h-full w-full flex-col justify-between overflow-hidden text-left cursor-pointer"
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden border-b border-white/[0.08]">
                    <PavilionArtCanvas
                      variant={item.id as PavilionVisualId}
                      pointer={pointers[item.id]}
                      className="transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111114] via-transparent to-transparent" />
                    <div className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-[#18181C]/90 backdrop-blur-md">
                      {ICON_MAP[item.id]}
                    </div>
                    <span className="absolute right-4 top-4 rounded-full border border-white/12 bg-[#18181C]/90 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#E8E6E1] backdrop-blur-md">
                      {item.index} · {item.badge}
                    </span>
                  </div>

                  <div className="px-6 pt-5">
                    <h3 className="font-display text-xl font-bold text-[#E8E6E1]">{item.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#9A9893]">{item.subtitle}</p>
                  </div>
                </div>

                <div className="mx-6 mb-6 mt-5 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.slice(0, 2).map((t) => (
                      <span
                        key={t}
                        className="rounded bg-[#18181C] border border-white/10 px-2 py-0.5 font-mono text-[11px] text-[#D4D2CD]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-[#E8E6E1] group-hover:text-[#E85D2A] transition-colors font-medium">
                    详情 <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            </MagicCard>
          ))}
        </div>
      </div>

      {/* 展馆详情暗黑建筑模态框 */}
      <AnimatePresence onExitComplete={() => opener.current?.focus({ preventScroll: true })}>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveItem(null)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setActiveItem(null);
              if (e.key === 'Tab') e.preventDefault();
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pavilionModalTitle"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl overflow-hidden rounded-3xl border border-white/12 bg-[#111114] text-[#E8E6E1] shadow-[0_30px_90px_rgba(0,0,0,0.75)]"
            >
              <div className="relative h-44 w-full border-b border-white/[0.08]">
                <PavilionArtCanvas variant={activeItem.id as PavilionVisualId} />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111114] via-[#111114]/30 to-transparent" />
                <div className="absolute inset-x-5 top-4 flex items-center justify-between gap-3">
                  <span className="rounded-full border border-[#E85D2A]/45 bg-[#09090B]/90 px-3 py-1 font-mono text-xs font-semibold text-[#E85D2A] backdrop-blur-md">
                    {activeItem.index} · {activeItem.badge}
                  </span>
                  <button
                    autoFocus
                    type="button"
                    onClick={() => {
                      soundEngine.click();
                      setActiveItem(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#09090B]/90 px-3 py-1 text-xs text-[#D4D2CD] hover:text-white backdrop-blur-md cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>关闭</span>
                  </button>
                </div>
              </div>

              <div className="p-6 sm:p-8 pt-5">
                <h3 id="pavilionModalTitle" className="font-display text-2xl font-bold text-[#E8E6E1]">
                  {activeItem.title}
                </h3>
                <p className="mt-2 text-sm font-medium text-[#D4D2CD]">{activeItem.lead}</p>

                <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#9A9893]">
                  {activeItem.body.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {activeItem.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-white/10 bg-[#18181C] px-2.5 py-1 font-mono text-[11px] text-[#D4D2CD]"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-6 rounded-2xl border-l-2 border-[#E85D2A] bg-[#18181C] p-4 text-xs leading-relaxed text-[#E8E6E1]">
                  {activeItem.practice}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
