import { BlurFade } from '@/components/ui/blur-fade';
import { TextGenerateEffect } from '@/components/ui/text-generate-effect';
import { PrecisionCadInstrument } from '@/classic/components/PrecisionCadInstrument';
import { MANIFESTO_SEGMENTS, PROFILE } from '@/data/portfolio';

export function ManifestoSection() {
  return (
    <section
      id="manifesto"
      className="relative border-y border-white/[0.08] bg-[#0C0C10] text-[#E8E6E1] py-24 sm:py-32"
      aria-label="关于我与工程信念"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 items-center">
        {/* 左栏：黑曜精密文字 + 信号铜橙引言 + 核心信念铭牌 */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <BlurFade inView delay={0.05}>
            <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#E85D2A] uppercase font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E85D2A]" />
              <span>01 / THE CRAFT · 工程宣言</span>
            </div>
            <p className="mt-4 font-serif-italic italic text-4xl leading-[1.08] text-[#E8E6E1] sm:text-5xl">
              Engineering with <span className="text-[#E85D2A]">Imagination</span>.
            </p>
          </BlurFade>

          <div className="mt-8">
            <TextGenerateEffect
              segments={MANIFESTO_SEGMENTS}
              duration={0.38}
              textClassName="font-sans text-lg font-medium leading-[1.85] tracking-[-0.01em] text-[#D4D2CD] sm:text-[22px] sm:leading-[1.8]"
            />
          </div>

          <BlurFade inView delay={0.2}>
            <div
              data-cad-box=""
              data-cad-tag="CORE BELIEF // SPEC"
              className="relative mt-8 flex flex-col gap-3 rounded-2xl border border-white/10 border-l-[3px] border-l-[#E85D2A] bg-[#111114] p-6 shadow-[0_18px_48px_rgba(0,0,0,0.45)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] tracking-[0.16em] text-[#E85D2A] uppercase font-semibold">
                  CORE BELIEF · 核心信念
                </span>
                <span className="font-mono text-[10px] tracking-[0.1em] text-[#5C5B57]">
                  {PROFILE.coordinates}
                </span>
              </div>
              <p className="font-display text-xl font-bold tracking-tight text-[#E8E6E1] sm:text-2xl">
                「{PROFILE.belief}」
              </p>
            </div>
          </BlurFade>
        </div>

        {/* 右栏：Dieter Rams / 黑曜工程谐波齿轮精密仪表 */}
        <div className="lg:col-span-5">
          <PrecisionCadInstrument />
        </div>
      </div>
    </section>
  );
}
