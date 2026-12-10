import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy, Github, Phone } from 'lucide-react';
import { Shader } from '@/shaders/Shader';
import { ORBS_LIGHT } from '@/shaders/recipes';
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
      const w = word.getBoundingClientRect().width;
      const avail = wrap.clientWidth;
      if (w > 0 && avail > 0) {
        word.style.fontSize = `${Math.floor((100 * avail) / w)}px`;
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (wordWrapRef.current) ro.observe(wordWrapRef.current);
    document.fonts?.ready?.then(fit);
    return () => ro.disconnect();
  }, []);

  return (
    <>
      {/* Chapter 6: Scrolltide Drop-a-Line WebGL2 ORBS_LIGHT 多巴胺浅色极光 + CTA Gallery */}
      <section id="contact" className="relative bg-[#FAF8F4] text-[#141418] py-24 sm:py-28 border-b border-black/[0.08]" aria-labelledby="contactHeading">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8 items-stretch">
          {/* 左：CTA.gallery 风格珍珠白高对比邀约卡片 */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#8B5CF6] uppercase font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-[#8B5CF6]" />
                <span>06 / CONNECT · DROP A LINE</span>
              </div>
              <h2 id="contactHeading" className="mt-4 font-display text-3xl font-bold leading-[1.1] tracking-tight text-[#141418] sm:text-5xl">
                技术不仅是知识，
                <br />
                更是创造价值的工具。
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-7 text-[#52525B] sm:text-base">
                如果你也对大语言模型、AI Agent、Python 自动化工作流，或者机械电子工程与机器人的结合感兴趣，欢迎来 GitHub 看看我的学习记录与练手目录，也可以通过微信或电话直接交流。
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <ShimmerButton
                  type="button"
                  data-cursor="打开 GitHub"
                  onClick={() => window.open(PROFILE.githubUrl, '_blank', 'noopener,noreferrer')}
                  shimmerColor="#FEF08A"
                  background="#FF5A36"
                  className="px-6 py-3.5 text-sm font-semibold border-[#FF5A36]/20 shadow-[0_12px_32px_rgba(255,90,54,0.28)]"
                >
                  <span className="flex items-center gap-2 text-white">
                    <Github className="h-4 w-4" />
                    <span>访问 GitHub 主页</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </ShimmerButton>

                <button
                  type="button"
                  data-cursor="复制链接"
                  onClick={() => handleCopy('github', PROFILE.githubUrl, 'GitHub 链接')}
                  className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-5 py-3.5 text-sm font-medium text-[#27272A] shadow-xs hover:border-black/25 hover:text-[#141418] transition-colors cursor-pointer"
                >
                  {copiedKey === 'github' ? <Check className="h-4 w-4 text-[#10B981]" /> : <Copy className="h-4 w-4" />}
                  <span>{copiedKey === 'github' ? '已复制链接' : '复制 GitHub 链接'}</span>
                </button>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-cursor="复制微信"
                onClick={() => handleCopy('wechat', PROFILE.wechat, '微信号')}
                className="inline-flex items-center gap-3 rounded-full border border-black/[0.08] bg-white px-4 py-2.5 text-xs shadow-xs hover:border-[#FF5A36]/55 transition-colors cursor-pointer"
              >
                <span className="font-mono font-semibold text-[#FF5A36]">WECHAT</span>
                <span className="font-mono font-medium text-[#141418]">{PROFILE.wechat}</span>
                <span className="text-neutral-400">{copiedKey === 'wechat' ? '已复制' : '点击复制'}</span>
              </button>

              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  data-cursor="复制手机"
                  onClick={() => handleCopy('phone', PROFILE.phone, '手机号')}
                  className="inline-flex items-center gap-3 rounded-full border border-black/[0.08] bg-white px-4 py-2.5 text-xs shadow-xs hover:border-[#0EA5E9]/55 transition-colors cursor-pointer"
                >
                  <span className="font-mono font-semibold text-[#0EA5E9]">MOBILE</span>
                  <span className="font-mono font-medium text-[#141418]">{PROFILE.phone}</span>
                  <span className="text-neutral-400">{copiedKey === 'phone' ? '已复制' : '点击复制'}</span>
                </button>

                <a
                  href={`tel:${PROFILE.phone}`}
                  data-cursor="一键拨号"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FF5A36]/30 bg-[#FFF4F0] px-4 py-2.5 font-mono text-xs font-semibold text-[#FF5A36] hover:bg-[#FF5A36] hover:text-white transition-colors"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>拨号</span>
                </a>
              </div>
            </div>
          </div>

          {/* 右：Scrolltide shaders-skill WebGL2 ORBS_LIGHT 珍珠白多巴胺极光流体明信片 */}
          <div className="lg:col-span-6 relative min-h-[340px] rounded-3xl overflow-hidden border border-black/[0.08] bg-[#FAF8F4] shadow-[0_24px_65px_rgba(15,23,42,0.06)]">
            <Shader
              fragment={ORBS_LIGHT}
              period={10}
              className="absolute inset-0 h-full w-full"
              fallback="radial-gradient(circle at 60% 40%, rgba(255,90,54,0.22), rgba(56,189,248,0.18), #FAF8F4 74%)"
              label="Scrolltide WebGL2 珍珠白多巴胺极光背景"
            />
            <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8 bg-gradient-to-t from-white/75 via-white/10 to-white/25">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border border-black/[0.08] bg-white/85 px-3 py-1 font-mono text-[11px] font-medium text-[#141418] shadow-2xs backdrop-blur-md">
                  SCROLLTIDE WEBGL2 SHADER // ORBS_LIGHT
                </span>
                <span className="rounded-full bg-white/70 px-2.5 py-0.5 font-mono text-[11px] text-[#3F3F46] backdrop-blur-sm">
                  {PROFILE.coordinates}
                </span>
              </div>

              <div className="rounded-2xl border border-black/[0.08] bg-white/86 p-5 shadow-sm backdrop-blur-xl">
                <p className="font-mono text-[11px] tracking-[0.14em] text-[#FF5A36] uppercase font-semibold">WORKBENCH POSTCARD</p>
                <p className="mt-2 font-sans text-lg sm:text-xl font-bold tracking-tight text-[#141418]">
                  石家庄铁道大学 · 机械电子工程 <span className="mx-1 text-[#FF5A36]">×</span> 石铁大 AI Lab
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">
                  开源组件实装：Three.js 物理折射核心（MeshTransmissionMaterial）、21st.dev Spline 3D、RobotExpressive.glb、Aceternity UI（Spotlight / 3D Card / Timeline / BackgroundBeams / FloatingDock）、Magic UI（AnimatedBeam / BorderBeam / ShimmerButton / MagicCard / NumberTicker / Marquee）、Scrolltide WebGL2（ORBS_LIGHT &amp; CONTOURS_LIGHT）与 Fontshare。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Monumental Footer (footer.design · 暖石白建筑感大页脚) */}
      <footer className="bg-[#EFECE4] text-[#141418] pt-16 pb-20 sm:pb-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 border-b border-black/10 pb-12 sm:grid-cols-3">
            <div>
              <h3 className="font-mono text-[11px] tracking-[0.18em] text-neutral-500 uppercase">01 / 网站章节</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#3F3F46]">
                <li><a href="#hero" className="hover:text-[#FF5A36] transition-colors">00 · 珍珠白物理折射 3D 开幕舞台</a></li>
                <li><a href="#manifesto" className="hover:text-[#FF5A36] transition-colors">01 · 暖白画廊工程宣言</a></li>
                <li><a href="#pavilions" className="hover:text-[#0EA5E9] transition-colors">02 · 探索展馆与多巴胺画作</a></li>
                <li><a href="#robot-lab" className="hover:text-[#10B981] transition-colors">03 · 白棚双引擎 3D 实验室</a></li>
                <li><a href="#ai-lab" className="hover:text-[#8B5CF6] transition-colors">04 · 石铁大 AI Lab</a></li>
                <li><a href="#roadmap" className="hover:text-[#F59E0B] transition-colors">05 · 成长时间轴</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] tracking-[0.18em] text-neutral-500 uppercase">02 / 仓库练手目录</h3>
              <ul className="mt-4 space-y-2.5 font-mono text-xs text-[#3F3F46]">
                {REPO_STEPS.map((r) => (
                  <li key={r.dir}>
                    <a
                      href={r.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-[#FF5A36] transition-colors group"
                    >
                      <span>{r.dir}</span>
                      <span className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] tracking-[0.18em] text-neutral-500 uppercase">03 / 生态组件溯源</h3>
              <p className="mt-4 text-xs leading-6 text-[#52525B]">
                3D 引擎：Three.js MeshTransmissionMaterial 折射核心、RobotExpressive.glb、21st.dev (serafim/splite)。
                <br />
                UI 组件：Aceternity UI、Magic UI 官方源码注册表直接安装。
                <br />
                着色器与排版：Scrolltide WebGL2（ORBS_LIGHT &amp; CONTOURS_LIGHT）、Fontshare (Clash Display / Satoshi / Cabinet Grotesk)。
              </p>
            </div>
          </div>

          {/* 巨型撑满宽度展示字标 */}
          <div ref={wordWrapRef} className="w-full overflow-hidden py-6" aria-hidden="true">
            <span
              ref={wordRef}
              className="inline-block whitespace-nowrap font-display font-bold leading-[0.86] tracking-[-0.04em] bg-gradient-to-r from-[#141418] via-[#27272A] via-[#FF5A36] to-[#0EA5E9] bg-clip-text text-transparent"
            >
              {PROFILE.englishName}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-6 font-mono text-xs text-[#52525B]">
            <span>© 2026 {PROFILE.name} · {PROFILE.handle}</span>
            <div className="flex items-center gap-5">
              <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#141418]">GitHub</a>
              <a href={`tel:${PROFILE.phone}`} className="hover:text-[#141418]">{PROFILE.phone}</a>
              <button
                type="button"
                onClick={() => {
                  const lenis = (window as unknown as { __lenis?: { scrollTo: (v: number) => void } }).__lenis;
                  if (lenis) lenis.scrollTo(0);
                  else window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-[#141418] shadow-2xs hover:border-[#FF5A36] hover:bg-[#FF5A36] hover:text-white transition-colors cursor-pointer"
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
