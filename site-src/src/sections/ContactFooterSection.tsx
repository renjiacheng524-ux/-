import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy, Github, Phone } from 'lucide-react';
import { Shader } from '@/shaders/Shader';
import { ORBS } from '@/shaders/recipes';
import { ShimmerButton } from '@/components/ui/shimmer-button';
import { PROFILE, REPO_STEPS } from '@/data/portfolio';

export function ContactFooterSection({ onNotify }: { onNotify: (msg: string) => void }) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const wordWrapRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);

  const handleCopy = async (key: string, value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      onNotify(`已复制${label}：${value}`);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      onNotify(`请手动复制${label}：${value}`);
    }
  };

  // Scrolltide house-style.md: 动态测量撑满容器宽度的巨型展示字标
  useEffect(() => {
    const fit = () => {
      const wrap = wordWrapRef.current;
      const word = wordRef.current;
      if (!wrap || !word) return;
      word.style.fontSize = '100px';
      const avail = wrap.clientWidth;
      const w = word.scrollWidth || 1;
      if (avail > 0) {
        const next = Math.min(220, Math.max(32, Math.floor((avail / w) * 100 * 0.99)));
        word.style.fontSize = `${next}px`;
      }
    };
    fit();
    window.addEventListener('resize', fit);
    document.fonts?.ready.then(fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  return (
    <>
      {/* Chapter 6: Scrolltide Drop-a-Line WebGL2 Shader + CTA Gallery 邀约区 */}
      <section id="contact" className="relative bg-[radial-gradient(ellipse_60%_24%_at_50%_0%,rgba(255,90,38,0.06),transparent_70%),#050507] py-24 sm:py-28 border-b border-white/10" aria-labelledby="contactHeading">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8 items-stretch">
          {/* 左：CTA.gallery 风格高对比度邀约卡片 */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#FF5A26] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A26]" />
                <span>06 / CONNECT · DROP A LINE</span>
              </div>
              <h2 id="contactHeading" className="mt-4 font-display text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">
                技术不仅是知识，
                <br />
                更是创造价值的工具。
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-7 text-neutral-300 sm:text-base">
                如果你也对大语言模型、AI Agent、Python 自动化工作流，或者机械电子工程与机器人的结合感兴趣，欢迎来 GitHub 看看我的学习记录与练手目录，也可以通过微信或电话直接交流。
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <ShimmerButton
                  type="button"
                  onClick={() => window.open(PROFILE.githubUrl, '_blank', 'noopener,noreferrer')}
                  shimmerColor="#FFB347"
                  background="#FF5A26"
                  className="px-6 py-3.5 text-sm font-semibold border-[#FF8C5A]/40 shadow-[0_0_36px_rgba(255,90,38,0.28)]"
                >
                  <span className="flex items-center gap-2 text-white">
                    <Github className="h-4 w-4" />
                    <span>访问 GitHub 主页</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </ShimmerButton>

                <button
                  type="button"
                  onClick={() => handleCopy('github', PROFILE.githubUrl, 'GitHub 链接')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3.5 text-sm font-medium text-neutral-200 hover:border-white/35 hover:text-white transition-colors"
                >
                  {copiedKey === 'github' ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  <span>{copiedKey === 'github' ? '已复制链接' : '复制 GitHub 链接'}</span>
                </button>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleCopy('wechat', PROFILE.wechat, '微信号')}
                className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-[#0D0D12] px-4 py-2.5 text-xs hover:border-[#FF5A26]/60 transition-colors"
              >
                <span className="font-mono text-[#FF8C5A]">WECHAT</span>
                <span className="font-mono font-medium text-white">{PROFILE.wechat}</span>
                <span className="text-neutral-500">{copiedKey === 'wechat' ? '已复制' : '点击复制'}</span>
              </button>

              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('phone', PROFILE.phone, '手机号')}
                  className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-[#0D0D12] px-4 py-2.5 text-xs hover:border-[#FF5A26]/60 transition-colors"
                >
                  <span className="font-mono text-[#FF8C5A]">MOBILE</span>
                  <span className="font-mono font-medium text-white">{PROFILE.phone}</span>
                  <span className="text-neutral-500">{copiedKey === 'phone' ? '已复制' : '点击复制'}</span>
                </button>

                <a
                  href={`tel:${PROFILE.phone}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FF5A26]/40 bg-[#FF5A26]/15 px-4 py-2.5 font-mono text-xs text-[#FF8C5A] hover:bg-[#FF5A26] hover:text-white transition-colors"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>拨号</span>
                </a>
              </div>
            </div>
          </div>

          {/* 右：Scrolltide shaders-skill WebGL2 ORBS 无缝胶片颗粒着色器工作室明信片 */}
          <div className="lg:col-span-6 relative min-h-[340px] rounded-3xl overflow-hidden border border-white/15 bg-[#0A0A0E]">
            <Shader
              fragment={ORBS}
              period={10}
              className="absolute inset-0 h-full w-full"
              fallback="radial-gradient(circle at 60% 40%, #ff5a2633, #050507 70%)"
              label="Scrolltide WebGL2 流体暖光渐变背景"
            />
            <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8 bg-gradient-to-t from-black/70 via-black/20 to-black/35">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border border-white/20 bg-black/45 px-3 py-1 font-mono text-[11px] text-white/90 backdrop-blur-md">
                  SCROLLTIDE WEBGL2 SHADER // ORBS
                </span>
                <span className="font-mono text-[11px] text-white/75">{PROFILE.coordinates}</span>
              </div>

              <div className="rounded-2xl border border-white/15 bg-black/50 p-5 backdrop-blur-xl">
                <p className="font-mono text-[11px] tracking-[0.14em] text-[#FFB347] uppercase">WORKBENCH POSTCARD</p>
                <p className="mt-2 font-sans text-lg sm:text-xl font-bold tracking-tight text-white">
                  石家庄铁道大学 · 机械电子工程 <span className="mx-1 text-[#FF8C5A]">×</span> 石铁大 AI Lab
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-300">
                  开源组件实装：Three.js 物理折射核心（MeshTransmissionMaterial）、21st.dev Spline 3D、RobotExpressive.glb、Aceternity UI（Spotlight / 3D Card / Timeline / BackgroundBeams / FloatingDock）、Magic UI（AnimatedBeam / BorderBeam / ShimmerButton / MagicCard / NumberTicker / Marquee）、Scrolltide WebGL2（ORBS &amp; CONTOURS）与 Fontshare。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Monumental Footer (footer.design) */}
      <footer className="bg-[#050507] pt-16 pb-28 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-12 sm:grid-cols-3">
            <div>
              <h3 className="font-mono text-[11px] tracking-[0.16em] text-neutral-500 uppercase">网站章节</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-neutral-300">
                <li><a href="#hero" className="hover:text-[#FF8C5A] transition-colors">00 · 物理折射 3D 开幕舞台</a></li>
                <li><a href="#manifesto" className="hover:text-[#FF8C5A] transition-colors">01 · 暖白画廊工程宣言</a></li>
                <li><a href="#pavilions" className="hover:text-[#FF8C5A] transition-colors">02 · 探索展馆与光学画作</a></li>
                <li><a href="#robot-lab" className="hover:text-[#FF8C5A] transition-colors">03 · 双引擎 3D 实验室</a></li>
                <li><a href="#ai-lab" className="hover:text-[#FF8C5A] transition-colors">04 · 石铁大 AI Lab</a></li>
                <li><a href="#roadmap" className="hover:text-[#FF8C5A] transition-colors">05 · 成长时间轴</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] tracking-[0.16em] text-neutral-500 uppercase">仓库练手目录</h3>
              <ul className="mt-4 space-y-2.5 font-mono text-xs text-neutral-300">
                {REPO_STEPS.map((r) => (
                  <li key={r.dir}>
                    <a href={r.href} target="_blank" rel="noopener noreferrer" className="hover:text-[#FF8C5A] transition-colors">
                      {r.dir} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] tracking-[0.16em] text-neutral-500 uppercase">生态组件溯源</h3>
              <p className="mt-4 text-xs leading-6 text-neutral-400">
                3D 引擎：Three.js MeshTransmissionMaterial 折射核心、21st.dev (serafim/splite)、RobotExpressive.glb。
                <br />
                UI 组件：Aceternity UI、Magic UI 官方源码注册表直接安装。
                <br />
                着色器与排版：Scrolltide WebGL2（ORBS &amp; CONTOURS）、Fontshare (Clash Display / Satoshi / Cabinet Grotesk)。
              </p>
            </div>
          </div>

          {/* 巨型撑满宽度展示字标 */}
          <div ref={wordWrapRef} className="w-full overflow-hidden py-6" aria-hidden="true">
            <span
              ref={wordRef}
              className="inline-block whitespace-nowrap font-display font-bold leading-[0.86] tracking-[-0.04em] bg-gradient-to-b from-white via-neutral-200 to-neutral-600 bg-clip-text text-transparent"
            >
              {PROFILE.englishName}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono text-xs text-neutral-500">
            <span>© 2026 {PROFILE.name} · {PROFILE.handle}</span>
            <div className="flex items-center gap-5">
              <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">GitHub</a>
              <a href={`tel:${PROFILE.phone}`} className="hover:text-white">{PROFILE.phone}</a>
              <button
                type="button"
                onClick={() => {
                  const lenis = (window as unknown as { __lenis?: { scrollTo: (v: number) => void } }).__lenis;
                  if (lenis) lenis.scrollTo(0);
                  else window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-neutral-200 hover:border-[#FF5A26] hover:bg-[#FF5A26] hover:text-white transition-colors"
              >
                <span>回到顶部</span>
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
