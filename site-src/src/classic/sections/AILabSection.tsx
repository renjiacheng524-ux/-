import confetti from 'canvas-confetti';
import { Sparkles } from 'lucide-react';
import { BackgroundBeams } from '@/components/ui/background-beams';
import { NumberTicker } from '@/components/ui/number-ticker';
import { ShimmerButton } from '@/components/ui/shimmer-button';
import { BlurFade } from '@/components/ui/blur-fade';
import { Shader } from '@/shaders/Shader';
import { CONTOURS } from '@/shaders/recipes';
import { soundEngine } from '@/classic/lib/sound';

export function AILabSection({ onCelebrate }: { onCelebrate: () => void }) {
  const triggerConfetti = () => {
    soundEngine.stamp();
    const colors = ['#E85D2A', '#F3F0EA', '#9A9893', '#F47B4E'];
    confetti({ particleCount: 70, spread: 70, origin: { x: 0.1, y: 0.78 }, angle: 58, colors });
    confetti({ particleCount: 70, spread: 70, origin: { x: 0.9, y: 0.78 }, angle: 122, colors });
    onCelebrate();
  };

  return (
    <section
      id="ai-lab"
      className="relative overflow-hidden bg-[#09090B] text-[#E8E6E1] py-20 sm:py-28 border-b border-white/[0.08]"
      aria-labelledby="aiLabHeading"
    >
      <BackgroundBeams className="opacity-35" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        {/* 旗舰工程等高线特展横幅：Scrolltide WebGL2 CONTOURS */}
        <div
          data-cad-box=""
          data-cad-tag="TERRAIN // CONTOURS.GLSL"
          className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-[#111114] shadow-[0_24px_75px_rgba(0,0,0,0.6)]"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
            <Shader
              fragment={CONTOURS}
              period={14}
              className="h-full w-full"
              fallback="radial-gradient(circle at 75% 30%, rgba(232,93,42,0.22), #09090B 72%)"
              label="石铁大 AI Lab 黑曜工程等高线背景"
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(9,9,11,0.9)_0%,rgba(9,9,11,0.72)_54%,rgba(9,9,11,0.28)_100%)]" />
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-8 p-7 sm:p-10 lg:grid-cols-12 items-end">
            <div className="lg:col-span-7">
              <BlurFade inView>
                <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#E85D2A] uppercase font-semibold">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E85D2A]" />
                  <span>04 / FOUNDER&apos;S LAB · WEBGL2 TOPOGRAPHY</span>
                </div>
                <h2 id="aiLabHeading" className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-[#E8E6E1] sm:text-5xl">
                  石铁大 AI Lab：
                  <br />
                  让更多同学用起 AI。
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-[#9A9893] sm:text-base">
                  大一期间，我从零发起并建设了校园科技社团<strong className="font-semibold text-[#E8E6E1]">「石铁大 AI Lab」</strong>
                  。从整体规划、组织管理、团队建设到招新宣传与技术分享，和志同道合的伙伴一起在校园里把真实可感的 AI 学习氛围点亮，让创意不止停留在聊天里，而是变成能运行的演示与作品。
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <ShimmerButton
                    type="button"
                    data-cursor="激发金属火花"
                    onClick={triggerConfetti}
                    shimmerColor="#FAF8F4"
                    background="#E85D2A"
                    className="border-white/15 px-6 py-3 text-sm font-semibold shadow-[0_12px_30px_rgba(232,93,42,0.3)]"
                  >
                    <span className="flex items-center gap-2 text-white">
                      <Sparkles className="h-4 w-4" />
                      <span>为 AI Lab 点亮礼花</span>
                    </span>
                  </ShimmerButton>
                  <span className="font-mono text-[11px] tracking-[0.12em] text-[#5C5B57]">
                    SHIJIAZHUANG TIEDAO UNIVERSITY
                  </span>
                </div>
              </BlurFade>
            </div>

            {/* 黑曜磨砂数据看板 */}
            <div className="lg:col-span-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-[#111114]/88 p-4 backdrop-blur-xl">
                <div className="font-display text-2xl font-bold text-[#E8E6E1] sm:text-3xl lg:text-4xl tabular-nums">
                  <NumberTicker value={120} className="text-[#E8E6E1] dark:text-[#E8E6E1]" />
                  <span className="text-[#E85D2A]">+</span>
                </div>
                <p className="mt-1.5 text-xs leading-snug text-[#9A9893]">名探索社团成员</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111114]/88 p-4 backdrop-blur-xl">
                <div className="font-display text-2xl font-bold text-[#E8E6E1] sm:text-3xl lg:text-4xl tabular-nums">
                  <span className="text-[#E85D2A]">0</span>
                  <NumberTicker value={3} className="text-[#E8E6E1] dark:text-[#E8E6E1]" />
                </div>
                <p className="mt-1.5 text-xs leading-snug text-[#9A9893]">个协同运转部门</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111114]/88 p-4 backdrop-blur-xl">
                <div className="font-display text-2xl font-bold text-[#E8E6E1] sm:text-3xl lg:text-4xl tabular-nums">
                  <span className="text-[#E85D2A]">0</span>
                  <NumberTicker value={3} className="text-[#E8E6E1] dark:text-[#E8E6E1]" />
                </div>
                <p className="mt-1.5 text-xs leading-snug text-[#9A9893]">条共创技术路线</p>
              </div>
            </div>
          </div>
        </div>

        {/* 下方黑曜建筑感双卡：三协同部门 & 三技术路线 */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div
            data-cad-box=""
            data-cad-tag="ORG // 3 DEPTS"
            className="rounded-3xl border border-white/[0.09] bg-[#111114] p-6 sm:p-7"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E85D2A]" />
                <h3 className="font-display text-lg font-bold text-[#E8E6E1]">三个协同部门</h3>
              </div>
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#5C5B57]">ORG STRUCTURE</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/12 bg-[#18181C] px-3.5 py-1 text-xs font-medium text-[#E8E6E1]">人力部</span>
              <span className="rounded-full border border-white/12 bg-[#18181C] px-3.5 py-1 text-xs font-medium text-[#E8E6E1]">AI 活动部</span>
              <span className="rounded-full border border-[#E85D2A]/45 bg-[#E85D2A]/12 px-3.5 py-1 text-xs font-medium text-[#E85D2A]">AI 媒体部</span>
            </div>
            <p className="mt-4 text-xs sm:text-sm leading-6 text-[#9A9893]">
              分别负责招新与团队凝聚、技术分享和破冰策划、海报视频与校园传播，让社团像小型工作室一样轻快运转。
            </p>
          </div>

          <div
            data-cad-box=""
            data-cad-tag="TRACKS // 3 PIPELINES"
            className="rounded-3xl border border-white/[0.09] bg-[#111114] p-6 sm:p-7"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E8E6E1]" />
                <h3 className="font-display text-lg font-bold text-[#E8E6E1]">三条技术路线</h3>
              </div>
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#5C5B57]">RESEARCH TRACKS</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-[#E85D2A]/45 bg-[#E85D2A]/12 px-3.5 py-1 text-xs font-medium text-[#E85D2A]">大模型</span>
              <span className="rounded-full border border-white/12 bg-[#18181C] px-3.5 py-1 text-xs font-medium text-[#E8E6E1]">机器视觉</span>
              <span className="rounded-full border border-white/12 bg-[#18181C] px-3.5 py-1 text-xs font-medium text-[#E8E6E1]">机器人</span>
            </div>
            <p className="mt-4 text-xs sm:text-sm leading-6 text-[#9A9893]">
              从生成式 AI 提示与智能体应用出发，衔接机器视觉感知和机器人控制实体，给不同基础的同学留出动手入口。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
