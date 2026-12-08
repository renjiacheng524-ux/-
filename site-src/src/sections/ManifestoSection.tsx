import { BlurFade } from '@/components/ui/blur-fade';
import { TextGenerateEffect } from '@/components/ui/text-generate-effect';
import { MANIFESTO_SEGMENTS, PROFILE } from '@/data/portfolio';

export function ManifestoSection() {
  return (
    <section
      id="manifesto"
      className="relative border-y border-white/10 bg-[#07070A] py-24 sm:py-32"
      aria-label="关于我与工程信念"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <aside className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
          <BlurFade inView delay={0.05}>
            <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#FF5A26] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A26]" />
              <span>01 / MANIFESTO</span>
            </div>
            <p className="mt-4 font-serif-italic italic text-3xl text-white sm:text-4xl">
              Engineering with <span className="text-[#FF8C5A]">Imagination</span>.
            </p>
            <p className="mt-4 font-mono text-xs leading-6 text-neutral-500">
              {PROFILE.coordinates}
              <br />
              SHIJIAZHUANG TIEDAO UNIV.
              <br />
              FOUNDER OF AI LAB
            </p>
          </BlurFade>
        </aside>

        <div className="lg:col-span-8">
          <TextGenerateEffect
            segments={MANIFESTO_SEGMENTS}
            duration={0.38}
            textClassName="font-sans text-xl font-medium leading-[1.78] tracking-[-0.01em] text-neutral-200 sm:text-2xl sm:leading-[1.75] lg:text-[26px]"
          />

          <BlurFade inView delay={0.35}>
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
              <span className="font-mono text-[11px] tracking-[0.14em] text-[#FFB347] uppercase">CORE BELIEF</span>
              <p className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                「{PROFILE.belief}」
              </p>
            </div>
          </BlurFade>
        </div>
      </div>
    </section>
  );
}
