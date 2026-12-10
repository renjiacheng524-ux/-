import { BlurFade } from '@/components/ui/blur-fade';
import { TextGenerateEffect } from '@/components/ui/text-generate-effect';
import { PrecisionCadInstrument } from '@/components/PrecisionCadInstrument';
import { MANIFESTO_SEGMENTS, PROFILE } from '@/data/portfolio';

export function ManifestoSection() {
  return (
    <section
      id="manifesto"
      data-travertine=""
      className="relative border-y border-black/[0.08] bg-[#F3F0EA] text-[#141416] py-24 sm:py-32"
      aria-label="关于我与工程信念"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 items-center">
        {/* 左栏：建筑杂志风深墨文字 + 铜橙引言 + 核心信念铭牌 */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <BlurFade inView delay={0.05}>
            <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#E85D2A] uppercase font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E85D2A]" />
              <span>01 / THE CRAFT · 工程宣言</span>
            </div>
            <p className="mt-4 font-serif-italic italic text-4xl leading-[1.08] text-[#141416] sm:text-5xl">
              Engineering with <span className="text-[#E85D2A]">Imagination</span>.
            </p>
          </BlurFade>

          <div className="mt-8">
            <TextGenerateEffect
              segments={MANIFESTO_SEGMENTS}
              duration={0.38}
              textClassName="font-sans text-lg font-medium leading-[1.85] tracking-[-0.01em] text-[#1D1C1A] sm:text-[22px] sm:leading-[1.8]"
            />
          </div>

          <BlurFade inView delay={0.2}>
            <div
              data-cad-box=""
              data-cad-tag="CORE BELIEF // SPEC"
              className="mt-8 flex flex-col gap-3 rounded-2xl border border-black/10 border-l-[3px] border-l-[#E85D2A] bg-[#FAF8F4] p-6 shadow-[0_12px_32px_rgba(20,20,22,0.05)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] tracking-[0.16em] text-[#E85D2A] uppercase font-semibold">
                  CORE BELIEF · 核心信念
                </span>
                <span className="font-mono text-[10px] tracking-[0.1em] text-black/45">
                  {PROFILE.coordinates}
                </span>
              </div>
              <p className="font-display text-xl font-bold tracking-tight text-[#141416] sm:text-2xl">
                「{PROFILE.belief}」
              </p>
            </div>
          </BlurFade>
        </div>

        {/* 右栏：Dieter Rams / 博物馆印刷风可交互精密齿轮制图仪 */}
        <div className="lg:col-span-5">
          <PrecisionCadInstrument />
        </div>
      </div>
    </section>
  );
}
