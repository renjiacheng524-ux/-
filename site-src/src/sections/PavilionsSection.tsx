import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Bot, Cog, Cpu, Sparkles, Terminal, X } from 'lucide-react';
import { CardBody, CardContainer, CardItem } from '@/components/ui/3d-card';
import { MagicCard } from '@/components/ui/magic-card';
import { BorderBeam } from '@/components/ui/border-beam';
import { BlurFade } from '@/components/ui/blur-fade';
import { PAVILIONS, type PavilionItem } from '@/data/portfolio';

const ICON_MAP: Record<string, React.ReactNode> = {
  agent: <Bot className="h-6 w-6 text-[#FF8C5A]" />,
  mech: <Cog className="h-6 w-6 text-[#FFB347]" />,
  python: <Terminal className="h-5 w-5 text-sky-400" />,
  llm: <Sparkles className="h-5 w-5 text-[#FF8C5A]" />,
  workflow: <Cpu className="h-5 w-5 text-emerald-400" />,
};

export function PavilionsSection() {
  const [activeItem, setActiveItem] = useState<PavilionItem | null>(null);
  const featured = PAVILIONS.filter((p) => p.featured);
  const rest = PAVILIONS.filter((p) => !p.featured);

  return (
    <section
      id="pavilions"
      className="relative bg-[#07070A] py-20 sm:py-28 border-b border-white/10"
      aria-labelledby="pavilionsHeading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BlurFade inView>
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#FF5A26] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A26]" />
                <span>03 / PAVILIONS · 3D CARD &amp; MAGIC CARD</span>
              </div>
              <h2 id="pavilionsHeading" className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                五个让我停不下来的探索展馆
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-neutral-400 sm:text-base">
              采用 Aceternity UI 3D Card 立体视差卡与 Magic UI MagicCard 聚光卡片构建，点击任意展馆即可查看完整工程实践笔记。
            </p>
          </div>
        </BlurFade>

        {/* 上排 2 大主线展馆：Aceternity UI 3D Card + Magic UI BorderBeam */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {featured.map((item, idx) => (
            <CardContainer key={item.id} containerClassName="py-0 w-full" className="w-full">
              <CardBody
                onClick={() => setActiveItem(item)}
                className="relative group/card h-auto w-full rounded-3xl border border-white/15 bg-[radial-gradient(ellipse_80%_45%_at_50%_0%,rgba(255,90,38,0.10),transparent_70%),#0C0C12] p-7 sm:p-8 cursor-pointer hover:border-[#FF5A26]/50 transition-colors"
              >
                <BorderBeam
                  size={140}
                  duration={8}
                  delay={idx * 2}
                  colorFrom="#FF5A26"
                  colorTo="#FFB347"
                />

                <div className="flex items-center justify-between gap-4">
                  <CardItem translateZ="50" className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04]">
                    {ICON_MAP[item.id]}
                  </CardItem>
                  <CardItem
                    translateZ="35"
                    className="rounded-md border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-neutral-300"
                  >
                    {item.index} · {item.badge}
                  </CardItem>
                </div>

                <CardItem translateZ="60" className="mt-6 font-display text-2xl font-bold text-white sm:text-3xl">
                  {item.title}
                </CardItem>

                <CardItem translateZ="45" as="p" className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                  {item.subtitle}
                </CardItem>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                  <CardItem translateZ="40" className="flex flex-wrap gap-2">
                    {item.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-neutral-300"
                      >
                        {t}
                      </span>
                    ))}
                  </CardItem>

                  <CardItem translateZ="55" className="inline-flex items-center gap-1 font-mono text-xs text-[#FF8C5A]">
                    <span>展开笔记</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </CardItem>
                </div>
              </CardBody>
            </CardContainer>
          ))}
        </div>

        {/* 下排 3 大核心展馆：Magic UI MagicCard 指针聚光卡 */}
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
                onClick={() => setActiveItem(item)}
                className="flex h-full w-full flex-col justify-between p-6 text-left sm:p-7 cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                      {ICON_MAP[item.id]}
                    </div>
                    <span className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-neutral-400">
                      {item.index} · {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-white">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-neutral-400">{item.subtitle}</p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-2 border-t border-white/10 pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.slice(0, 2).map((t) => (
                      <span key={t} className="rounded bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-neutral-300">
                        {t}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-neutral-300 group-hover:text-[#FF8C5A]">
                    详情 <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            </MagicCard>
          ))}
        </div>
      </div>

      {/* 展馆详情弹窗 */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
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
              className="w-full max-w-xl rounded-3xl border border-white/15 bg-[#0E0E14] p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-md border border-[#FF5A26]/40 bg-[#FF5A26]/10 px-2.5 py-1 font-mono text-xs text-[#FF8C5A]">
                  {activeItem.index} · {activeItem.badge}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-neutral-300 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>关闭</span>
                </button>
              </div>

              <h3 id="pavilionModalTitle" className="mt-4 font-display text-2xl font-bold text-white">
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
