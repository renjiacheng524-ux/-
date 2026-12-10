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
  agent: <Bot className="h-6 w-6 text-[#FF5A36]" />,
  mech: <Cog className="h-6 w-6 text-[#0EA5E9]" />,
  python: <Terminal className="h-5 w-5 text-[#10B981]" />,
  llm: <Sparkles className="h-5 w-5 text-[#8B5CF6]" />,
  workflow: <Cpu className="h-5 w-5 text-[#F59E0B]" />,
};

export function PavilionsSection() {
  const [activeItem, setActiveItem] = useState<PavilionItem | null>(null);
  const featured = PAVILIONS.filter((p) => p.featured);
  const rest = PAVILIONS.filter((p) => !p.featured);

  return (
    <section
      id="pavilions"
      className="relative bg-[#FAF8F4] text-[#141418] py-20 sm:py-28 border-b border-black/[0.08]"
      aria-labelledby="pavilionsHeading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BlurFade inView>
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#0EA5E9] uppercase font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0EA5E9]" />
                <span>02 / PAVILIONS · LIGHT GALLERY &amp; 3D CARD</span>
              </div>
              <h2 id="pavilionsHeading" className="mt-3 font-display text-3xl font-bold tracking-tight text-[#141418] sm:text-5xl">
                五个让我停不下来的探索展馆
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#52525B] sm:text-base">
              在通透珍珠白瓷卡上以 60fps 光学动态画作配合 Aceternity UI 3D Card 与 Magic UI MagicCard 构建，点击任意展馆打开完整工程实践笔记。
            </p>
          </div>
        </BlurFade>

        {/* 上排 2 大主线展馆：白瓷 Aceternity 3D Card + 浅色光学底画 + Magic UI BorderBeam */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {featured.map((item, idx) => (
            <CardContainer key={item.id} containerClassName="py-0 w-full" className="w-full">
              <CardBody
                data-cursor="展开蓝图"
                onClick={() => setActiveItem(item)}
                className="relative group/card flex flex-col justify-between min-h-[380px] sm:min-h-[420px] h-auto w-full overflow-hidden rounded-3xl border border-black/[0.08] bg-white p-7 sm:p-8 shadow-[0_20px_55px_rgba(15,23,42,0.06)] cursor-pointer hover:border-[#FF5A36]/45 transition-colors"
              >
                {/* 全幅浅色光学动态底画 + 柔和白瓷底部渐变确保深墨标题锐利清晰 */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
                  <PavilionArtCanvas variant={item.id as PavilionVisualId} />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.06)_0%,rgba(255,255,255,0.58)_48%,rgba(255,255,255,0.96)_86%,#FFFFFF_100%)]" />
                </div>

                <BorderBeam
                  size={150}
                  duration={8}
                  delay={idx * 2}
                  colorFrom={idx === 0 ? '#FF5A36' : '#0EA5E9'}
                  colorTo={idx === 0 ? '#F59E0B' : '#10B981'}
                />

                <div className="relative z-10 flex items-center justify-between gap-4">
                  <CardItem translateZ="50" className="flex h-12 w-12 items-center justify-center rounded-2xl border border-black/[0.08] bg-white/90 shadow-xs backdrop-blur-md">
                    {ICON_MAP[item.id]}
                  </CardItem>
                  <CardItem
                    translateZ="35"
                    className="rounded-full border border-black/[0.08] bg-white/90 px-3 py-1 font-mono text-[11px] font-medium text-[#27272A] shadow-2xs backdrop-blur-md"
                  >
                    {item.index} · {item.badge}
                  </CardItem>
                </div>

                <div className="relative z-10 mt-16">
                  <CardItem translateZ="60" className="font-display text-2xl font-bold text-[#141418] sm:text-3xl">
                    {item.title}
                  </CardItem>

                  <CardItem translateZ="45" as="p" className="mt-3 text-sm leading-relaxed text-[#3F3F46] sm:text-base">
                    {item.subtitle}
                  </CardItem>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.08] pt-5">
                    <CardItem translateZ="40" className="flex flex-wrap gap-2">
                      {item.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-black/[0.08] bg-[#FAF8F4] px-2.5 py-1 font-mono text-[11px] text-[#3F3F46]"
                        >
                          {t}
                        </span>
                      ))}
                    </CardItem>

                    <CardItem translateZ="55" className="inline-flex items-center gap-1 font-mono text-xs text-[#FF5A36] font-semibold">
                      <span>展开笔记</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </CardItem>
                  </div>
                </div>
              </CardBody>
            </CardContainer>
          ))}
        </div>

        {/* 下排 3 大核心展馆：顶部嵌入浅色多巴胺艺术视窗 + 白瓷 MagicCard */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {rest.map((item) => (
            <MagicCard
              key={item.id}
              gradientFrom="#FF5A36"
              gradientTo="#0EA5E9"
              gradientColor="rgba(14, 165, 233, 0.08)"
              gradientSize={240}
              className="rounded-3xl shadow-[0_14px_40px_rgba(15,23,42,0.05)]"
            >
              <button
                type="button"
                data-cursor="展开笔记"
                onClick={() => setActiveItem(item)}
                className="group flex h-full w-full flex-col justify-between overflow-hidden text-left cursor-pointer"
              >
                <div>
                  {/* 顶部 16:10 多巴胺光学动态艺术视窗 */}
                  <div className="relative h-44 w-full overflow-hidden border-b border-black/[0.07]">
                    <PavilionArtCanvas
                      variant={item.id as PavilionVisualId}
                      className="transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/95 via-transparent to-transparent" />
                    <div className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl border border-black/[0.08] bg-white/90 shadow-2xs backdrop-blur-md">
                      {ICON_MAP[item.id]}
                    </div>
                    <span className="absolute right-4 top-4 rounded-full border border-black/[0.08] bg-white/90 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#27272A] shadow-2xs backdrop-blur-md">
                      {item.index} · {item.badge}
                    </span>
                  </div>

                  <div className="px-6 pt-5">
                    <h3 className="font-display text-xl font-bold text-[#141418]">{item.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#52525B]">{item.subtitle}</p>
                  </div>
                </div>

                <div className="mx-6 mb-6 mt-5 flex items-center justify-between gap-2 border-t border-black/[0.07] pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.slice(0, 2).map((t) => (
                      <span key={t} className="rounded bg-[#FAF8F4] border border-black/[0.06] px-2 py-0.5 font-mono text-[11px] text-[#3F3F46]">
                        {t}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-[#27272A] group-hover:text-[#FF5A36] transition-colors font-medium">
                    详情 <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            </MagicCard>
          ))}
        </div>
      </div>

      {/* 展馆详情白瓷弹窗 */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-sm"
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
              className="w-full max-w-xl overflow-hidden rounded-3xl border border-black/10 bg-white text-[#141418] shadow-[0_30px_90px_rgba(15,23,42,0.2)]"
            >
              <div className="relative h-44 w-full border-b border-black/[0.08]">
                <PavilionArtCanvas variant={activeItem.id as PavilionVisualId} />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white via-white/30 to-transparent" />
                <div className="absolute inset-x-5 top-4 flex items-center justify-between gap-3">
                  <span className="rounded-full border border-[#FF5A36]/35 bg-white/92 px-3 py-1 font-mono text-xs font-semibold text-[#FF5A36] backdrop-blur-md">
                    {activeItem.index} · {activeItem.badge}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveItem(null)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/92 px-3 py-1 text-xs text-[#27272A] hover:text-[#141418] backdrop-blur-md cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>关闭</span>
                  </button>
                </div>
              </div>

              <div className="p-6 sm:p-8 pt-5">
                <h3 id="pavilionModalTitle" className="font-display text-2xl font-bold text-[#141418]">
                  {activeItem.title}
                </h3>
                <p className="mt-2 text-sm font-medium text-[#27272A]">{activeItem.lead}</p>

                <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#52525B]">
                  {activeItem.body.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {activeItem.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-black/[0.08] bg-[#FAF8F4] px-2.5 py-1 font-mono text-[11px] text-[#3F3F46]"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-6 rounded-2xl border-l-2 border-[#FF5A36] bg-[#FAF8F4] p-4 text-xs leading-relaxed text-[#27272A]">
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
