import confetti from 'canvas-confetti';
import { Sparkles } from 'lucide-react';
import { BackgroundBeams } from '@/components/ui/background-beams';
import { NumberTicker } from '@/components/ui/number-ticker';
import { ShimmerButton } from '@/components/ui/shimmer-button';
import { BlurFade } from '@/components/ui/blur-fade';
import { Shader } from '@/shaders/Shader';
import { CONTOURS_LIGHT } from '@/shaders/recipes';

export function AILabSection({ onCelebrate }: { onCelebrate: () => void }) {
  const triggerConfetti = () => {
    const colors = ['#FF5A36', '#0EA5E9', '#10B981', '#F59E0B', '#8B5CF6'];
    confetti({ particleCount: 70, spread: 70, origin: { x: 0.1, y: 0.78 }, angle: 58, colors });
    confetti({ particleCount: 70, spread: 70, origin: { x: 0.9, y: 0.78 }, angle: 122, colors });
    onCelebrate();
  };

  return (
    <section
      id="ai-lab"
      className="relative overflow-hidden bg-[#FAF8F4] text-[#141418] py-20 sm:py-28 border-b border-black/[0.08]"
      aria-labelledby="aiLabHeading"
    >
      <BackgroundBeams className="opacity-40" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        {/* 旗舰浅色等高线视觉特展横幅：Scrolltide WebGL2 CONTOURS_LIGHT */}
        <div className="relative overflow-hidden rounded-3xl border border-black/[0.08] bg-white shadow-[0_24px_70px_rgba(15,23,42,0.06)]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
            <Shader
              fragment={CONTOURS_LIGHT}
              period={14}
              className="h-full w-full"
              fallback="radial-gradient(circle at 75% 30%, rgba(14,165,233,0.16), #FBF9F5 70%)"
              label="石铁大 AI Lab 珍珠白多巴胺工程等高线背景"
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.9)_0%,rgba(255,255,255,0.72)_54%,rgba(255,255,255,0.28)_100%)]" />
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-8 p-7 sm:p-10 lg:grid-cols-12 items-end">
            <div className="lg:col-span-7">
              <BlurFade inView>
                <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#8B5CF6] uppercase font-semibold">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#8B5CF6]" />
                  <span>04 / FOUNDER&apos;S LAB · WEBGL2 LIGHT CONTOURS</span>
                </div>
                <h2 id="aiLabHeading" className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-[#141418] sm:text-5xl">
                  石铁大 AI Lab：
                  <br />
                  让更多同学用起 AI。
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-[#3F3F46] sm:text-base">
                  大一期间，我从零发起并建设了校园科技社团<strong className="font-semibold text-[#141418]">「石铁大 AI Lab」</strong>
                  。从整体规划、组织管理、团队建设到招新宣传与技术分享，和志同道合的伙伴一起在校园里把真实可感的 AI 学习氛围点亮，让创意不止停留在聊天里，而是变成能运行的演示与作品。
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <ShimmerButton
                    type="button"
                    data-cursor="放礼花庆祝"
                    onClick={triggerConfetti}
                    shimmerColor="#FEF08A"
                    background="#FF5A36"
                    className="border-[#FF5A36]/20 px-6 py-3 text-sm font-semibold shadow-[0_12px_30px_rgba(255,90,54,0.28)]"
                  >
                    <span className="flex items-center gap-2 text-white">
                      <Sparkles className="h-4 w-4 text-amber-100" />
                      <span>为 AI Lab 点亮礼花</span>
                    </span>
                  </ShimmerButton>
                  <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500">
                    SHIJIAZHUANG TIEDAO UNIVERSITY
                  </span>
                </div>
              </BlurFade>
            </div>

            {/* 白瓷磨砂数据看板 */}
            <div className="lg:col-span-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-black/[0.08] bg-white/85 p-4 shadow-xs backdrop-blur-xl">
                <div className="font-display text-2xl font-bold text-[#FF5A36] sm:text-3xl lg:text-4xl tabular-nums">
                  <NumberTicker value={120} className="text-[#FF5A36] dark:text-[#FF5A36]" />+
                </div>
                <p className="mt-1.5 text-xs leading-snug text-[#52525B]">名探索社团成员</p>
              </div>

              <div className="rounded-2xl border border-black/[0.08] bg-white/85 p-4 shadow-xs backdrop-blur-xl">
                <div className="font-display text-2xl font-bold text-[#0EA5E9] sm:text-3xl lg:text-4xl tabular-nums">
                  0<NumberTicker value={3} className="text-[#0EA5E9] dark:text-[#0EA5E9]" />
                </div>
                <p className="mt-1.5 text-xs leading-snug text-[#52525B]">个协同运转部门</p>
              </div>

              <div className="rounded-2xl border border-black/[0.08] bg-white/85 p-4 shadow-xs backdrop-blur-xl">
                <div className="font-display text-2xl font-bold text-[#10B981] sm:text-3xl lg:text-4xl tabular-nums">
                  0<NumberTicker value={3} className="text-[#10B981] dark:text-[#10B981]" />
                </div>
                <p className="mt-1.5 text-xs leading-snug text-[#52525B]">条共创技术路线</p>
              </div>
            </div>
          </div>
        </div>

        {/* 下方白瓷建筑感双卡：三协同部门 & 三技术路线 */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="rounded-3xl border border-black/[0.08] bg-white p-6 sm:p-7 shadow-[0_14px_40px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5A36] shadow-[0_0_8px_rgba(255,90,54,0.45)]" />
                <h3 className="font-display text-lg font-bold text-[#141418]">三个协同部门</h3>
              </div>
              <span className="font-mono text-[10px] tracking-[0.14em] text-neutral-400">ORG STRUCTURE</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-medium text-[#EA580C]">人力部</span>
              <span className="rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1 text-xs font-medium text-[#0284C7]">AI 活动部</span>
              <span className="rounded-full border border-violet-200 bg-violet-50 px-3.5 py-1 text-xs font-medium text-[#7C3AED]">AI 媒体部</span>
            </div>
            <p className="mt-4 text-xs sm:text-sm leading-6 text-[#52525B]">
              分别负责招新与团队凝聚、技术分享和破冰策划、海报视频与校园传播，让社团像小型工作室一样轻快运转。
            </p>
          </div>

          <div className="rounded-3xl border border-black/[0.08] bg-white p-6 sm:p-7 shadow-[0_14px_40px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0EA5E9] shadow-[0_0_8px_rgba(14,165,233,0.45)]" />
                <h3 className="font-display text-lg font-bold text-[#141418]">三条技术路线</h3>
              </div>
              <span className="font-mono text-[10px] tracking-[0.14em] text-neutral-400">RESEARCH TRACKS</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-medium text-[#D97706]">大模型</span>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-medium text-[#059669]">机器视觉</span>
              <span className="rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1 text-xs font-medium text-[#E11D48]">机器人</span>
            </div>
            <p className="mt-4 text-xs sm:text-sm leading-6 text-[#52525B]">
              从生成式 AI 提示与智能体应用出发，衔接机器视觉感知和机器人控制实体，给不同基础的同学留出动手入口。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
