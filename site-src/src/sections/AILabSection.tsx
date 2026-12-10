import confetti from 'canvas-confetti';
import { Sparkles } from 'lucide-react';
import { BackgroundBeams } from '@/components/ui/background-beams';
import { NumberTicker } from '@/components/ui/number-ticker';
import { ShimmerButton } from '@/components/ui/shimmer-button';
import { BlurFade } from '@/components/ui/blur-fade';
import { Shader } from '@/shaders/Shader';
import { CONTOURS } from '@/shaders/recipes';

export function AILabSection({ onCelebrate }: { onCelebrate: () => void }) {
  const triggerConfetti = () => {
    const colors = ['#FF5A26', '#FFB347', '#F5F5F7', '#38BDF8'];
    confetti({ particleCount: 70, spread: 70, origin: { x: 0.1, y: 0.78 }, angle: 58, colors });
    confetti({ particleCount: 70, spread: 70, origin: { x: 0.9, y: 0.78 }, angle: 122, colors });
    onCelebrate();
  };

  return (
    <section
      id="ai-lab"
      className="relative overflow-hidden bg-[#050507] py-20 sm:py-28 border-b border-white/10"
      aria-labelledby="aiLabHeading"
    >
      <BackgroundBeams className="opacity-75" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        {/* 旗舰视觉特展横幅：Scrolltide WebGL2 CONTOURS 工程地形光影着色器 */}
        <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#09090D]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 opacity-80">
            <Shader
              fragment={CONTOURS}
              period={14}
              className="h-full w-full"
              fallback="radial-gradient(circle at 75% 30%, rgba(255,90,38,0.22), #09090D 70%)"
              label="石铁大 AI Lab 工程等高线动态地形背景"
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,5,7,0.92)_0%,rgba(5,5,7,0.72)_54%,rgba(5,5,7,0.5)_100%)]" />
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-8 p-7 sm:p-10 lg:grid-cols-12 items-end">
            <div className="lg:col-span-7">
              <BlurFade inView>
                <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#FF5A26] uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A26]" />
                  <span>04 / FOUNDER&apos;S LAB · WEBGL2 CONTOURS</span>
                </div>
                <h2 id="aiLabHeading" className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
                  石铁大 AI Lab：
                  <br />
                  让更多同学用起 AI。
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-neutral-300 sm:text-base">
                  大一期间，我从零发起并建设了校园科技社团<strong className="text-white">「石铁大 AI Lab」</strong>
                  。从整体规划、组织管理、团队建设到招新宣传与技术分享，和志同道合的伙伴一起在校园里把真实可感的 AI 学习氛围点亮，让创意不止停留在聊天里，而是变成能运行的演示与作品。
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <ShimmerButton
                    type="button"
                    data-cursor="放礼花庆祝"
                    onClick={triggerConfetti}
                    shimmerColor="#FFB347"
                    background="#14141B"
                    className="border-white/20 px-6 py-3 text-sm font-semibold shadow-[0_0_28px_rgba(255,90,38,0.25)]"
                  >
                    <span className="flex items-center gap-2 text-white">
                      <Sparkles className="h-4 w-4 text-[#FF8C5A]" />
                      <span>为 AI Lab 点亮礼花</span>
                    </span>
                  </ShimmerButton>
                  <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-400">
                    SHIJIAZHUANG TIEDAO UNIVERSITY
                  </span>
                </div>
              </BlurFade>
            </div>

            {/* 悬浮磨砂数据看板 */}
            <div className="lg:col-span-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/15 bg-black/55 p-4 backdrop-blur-xl">
                <div className="font-display text-2xl font-bold text-[#FF8C5A] sm:text-3xl lg:text-4xl tabular-nums">
                  <NumberTicker value={120} className="text-[#FF8C5A]" />+
                </div>
                <p className="mt-1.5 text-xs leading-snug text-neutral-300">名探索社团成员</p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-black/55 p-4 backdrop-blur-xl">
                <div className="font-display text-2xl font-bold text-white sm:text-3xl lg:text-4xl tabular-nums">
                  0<NumberTicker value={3} className="text-white" />
                </div>
                <p className="mt-1.5 text-xs leading-snug text-neutral-300">个协同运转部门</p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-black/55 p-4 backdrop-blur-xl">
                <div className="font-display text-2xl font-bold text-white sm:text-3xl lg:text-4xl tabular-nums">
                  0<NumberTicker value={3} className="text-white" />
                </div>
                <p className="mt-1.5 text-xs leading-snug text-neutral-300">条共创技术路线</p>
              </div>
            </div>
          </div>
        </div>

        {/* 下方建筑感双卡：三协同部门 & 三技术路线 */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-[#0C0C12]/90 p-6 sm:p-7 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5A26] shadow-[0_0_10px_#FF5A26]" />
                <h3 className="font-display text-lg font-bold text-white">三个协同部门</h3>
              </div>
              <span className="font-mono text-[10px] tracking-[0.14em] text-neutral-500">ORG STRUCTURE</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {['人力部', 'AI 活动部', 'AI 媒体部'].map((dept) => (
                <span
                  key={dept}
                  className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1 text-xs font-medium text-neutral-200"
                >
                  {dept}
                </span>
              ))}
            </div>
            <p className="mt-4 text-xs sm:text-sm leading-6 text-neutral-400">
              分别负责招新与团队凝聚、技术分享和破冰策划、海报视频与校园传播，让社团像小型工作室一样轻快运转。
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#0C0C12]/90 p-6 sm:p-7 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FFB347] shadow-[0_0_10px_#FFB347]" />
                <h3 className="font-display text-lg font-bold text-white">三条技术路线</h3>
              </div>
              <span className="font-mono text-[10px] tracking-[0.14em] text-neutral-500">RESEARCH TRACKS</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {['大模型', '机器视觉', '机器人'].map((track) => (
                <span
                  key={track}
                  className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1 text-xs font-medium text-neutral-200"
                >
                  {track}
                </span>
              ))}
            </div>
            <p className="mt-4 text-xs sm:text-sm leading-6 text-neutral-400">
              从生成式 AI 提示与智能体应用出发，衔接机器视觉感知和机器人控制实体，给不同基础的同学留出动手入口。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
