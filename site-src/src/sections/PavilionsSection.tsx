import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Bot, Cog, Cpu, Sparkles, Terminal, X } from 'lucide-react';
import { CardBody, CardContainer, CardItem } from '@/components/ui/3d-card';
import { MagicCard } from '@/components/ui/magic-card';
import { BorderBeam } from '@/components/ui/border-beam';
import { BlurFade } from '@/components/ui/blur-fade';
import { PavilionArtCanvas, type PavilionVisualId } from '@/components/PavilionArtCanvas';
import { PAVILIONS, type PavilionItem } from '@/data/portfolio';

const ICON_MAP: Record<string, React.ReactNode> = {
  agent: <Bot className="h-6 w-6 text-[#FF8C5A]" />,
  mech: <Cog className="h-6 w-6 text-[#FFB347]" />,
  python: <Terminal className="h-5 w-5 text-sky-400" />,
  llm: <Sparkles className="h-5 w-5 text-[#FF5A26]" />,
  workflow: <Cpu className="h-5 w-5 text-emerald-400" />,
};

export function PavilionsSection() {
  const [activeItem, setActiveItem] = useState<PavilionItem | null>(null);
  const featured = PAVILIONS.filter((p) => p.featured);
  const rest = PAVILIONS.filter((p) => !p.featured);

  return (
    <section
      id="pavilions"
      className="relative bg-[#060609] py-20 sm:py-28 border-b border-white/10"
      aria-labelledby="pavilionsHeading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BlurFade inView>
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#FF5A26] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A26]" />
                <span>02 / PAVILIONS · 3D CARD &amp; GENERATIVE GALLERY</span>
              </div>
              <h2 id="pavilionsHeading" className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                五个让我停不下来的探索展馆
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-neutral-400 sm:text-base">
              以定制 60fps 生成式光学画作配合 Aceternity UI 3D Card 立体视差卡与 Magic UI MagicCard 构建，点击任意展馆打开完整工程实践笔记。
            </p>
          </div>
        </BlurFade>

        {/* 上排 2 大主线展馆：Aceternity UI 3D Card + 全幅定制动态画作 + Magic UI BorderBeam */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {featured.map((item, idx) => (
            <CardContainer key={item.id} containerClassName="py-0 w-full" className="w-full">
              <CardBody
                data-cursor="展开蓝图"
                onClick={() => setActiveItem(item)}
                className="relative group/card flex flex-col justify-between min-h-[380px] sm:min-h-[420px] h-auto w-full overflow-hidden rounded-3xl border border-white/15 bg-[#0C0C12] p-7 sm:p-8 cursor-pointer hover:border-[#FF5A26]/55 transition-colors"
              >
                {/* 全幅 60fps 光学视觉底画 + 高对比暗角渐变确保文字清晰 */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
                  <PavilionArtCanvas variant={item.id as PavilionVisualId} />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,6,9,0.28)_0%,rgba(6,6,9,0.52)_42%,rgba(6,6,9,0.94)_88%,#060609_100%)]" />
                </div>

                <BorderBeam
                  size={150}
                  duration={8}
                  delay={idx * 2}
                  colorFrom="#FF5A26"
                  colorTo="#FFB347"
                />

                <div className="relative z-10 flex items-center justify-between gap-4">
                  <CardItem translateZ="50" className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-black/55 backdrop-blur-md">
                    {ICON_MAP[item.id]}
                  </CardItem>
                  <CardItem
                    translateZ="35"
                    className="rounded-full border border-white/15 bg-black/55 px-3 py-1 font-mono text-[11px] text-neutral-200 backdrop-blur-md"
                  >
                    {item.index} · {item.badge}
                  </CardItem>
                </div>

                <div className="relative z-10 mt-16">
                  <CardItem translateZ="60" className="font-display text-2xl font-bold text-white sm:text-3xl">
                    {item.title}
                  </CardItem>

                  <CardItem translateZ="45" as="p" className="mt-3 text-sm leading-relaxed text-neutral-200 sm:text-base">
                    {item.subtitle}
                  </CardItem>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5">
                    <CardItem translateZ="40" className="flex flex-wrap gap-2">
                      {item.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-white/15 bg-black/55 px-2.5 py-1 font-mono text-[11px] text-neutral-200 backdrop-blur-sm"
                        >
                          {t}
                        </span>
                      ))}
                    </CardItem>

                    <CardItem translateZ="55" className="inline-flex items-center gap-1 font-mono text-xs text-[#FF8C5A] font-semibold">
                      <span>展开笔记</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </CardItem>
                  </div>
                </div>
              </CardBody>
            </CardContainer>
          ))}
        </div>

        {/* 下排 3 大核心展馆：顶部嵌入独立定制视窗 + Magic UI MagicCard 指针聚光卡 */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {rest.map((item) => (
            <MagicCard
              key={item.id}
              gradientFrom="#FF5A26"
              gradientTo="#FFB347"
              gradientColor="rgba(255, 90, 38, 0.14)"
              gradientSize={240}
              className="rounded-3xl"
            >
              <button
                type="button"
                data-cursor="展开笔记"
                onClick={() => setActiveItem(item)}
                className="group flex h-full w-full flex-col justify-between overflow-hidden text-left cursor-pointer"
              >
                <div>
                  {/* 顶部 16:10 定制视觉艺术视窗 */}
                  <div className="relative h-44 w-full overflow-hidden border-b border-white/10">
                    <PavilionArtCanvas
                      variant={item.id as PavilionVisualId}
                      className="transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0C12] via-transparent to-transparent" />
                    <div className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-black/60 backdrop-blur-md">
                      {ICON_MAP[item.id]}
                    </div>
                    <span className="absolute right-4 top-4 rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 font-mono text-[10px] text-neutral-200 backdrop-blur-md">
                      {item.index} · {item.badge}
                    </span>
                  </div>

                  <div className="px-6 pt-5">
                    <h3 className="font-display text-xl font-bold text-white">{item.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-neutral-400">{item.subtitle}</p>
                  </div>
                </div>

                <div className="mx-6 mb-6 mt-5 flex items-center justify-between gap-2 border-t border-white/10 pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.slice(0, 2).map((t) => (
                      <span key={t} className="rounded bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-neutral-300">
                        {t}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-neutral-300 group-hover:text-[#FF8C5A] transition-colors">
                    详情 <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            </MagicCard>
          ))}
        </div>
      </div>

      {/* 展馆详情弹窗（顶部配同款生成式视觉横幅） */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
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
              className="w-full max-w-xl overflow-hidden rounded-3xl border border-white/15 bg-[#0E0E14] shadow-2xl"
            >
              <div className="relative h-44 w-full border-b border-white/10">
                <PavilionArtCanvas variant={activeItem.id as PavilionVisualId} />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0E14] via-black/35 to-transparent" />
                <div className="absolute inset-x-5 top-4 flex items-center justify-between gap-3">
                  <span className="rounded-full border border-[#FF5A26]/50 bg-black/65 px-3 py-1 font-mono text-xs text-[#FF8C5A] backdrop-blur-md">
                    {activeItem.index} · {activeItem.badge}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveItem(null)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-3 py-1 text-xs text-neutral-200 hover:text-white backdrop-blur-md cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>关闭</span>
                  </button>
                </div>
              </div>

              <div className="p-6 sm:p-8 pt-5">
                <h3 id="pavilionModalTitle" className="font-display text-2xl font-bold text-white">
                  {activeItem.title}
                </h3>
                <p className="mt-2 text-sm font-medium text-neutral-200">{activeItem.lead}</p>

                <div className="mt-4 space-y-3 text-sm leading-relaxed text-neutral-400">
                  {activeItem.body.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {activeItem.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-neutral-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-6 rounded-2xl border-l-2 border-[#FF5A26] bg-white/[0.04] p-4 text-xs leading-relaxed text-neutral-200">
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
