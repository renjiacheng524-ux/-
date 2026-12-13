import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy, Github, Phone, Stamp } from 'lucide-react';
import { Shader } from '@/shaders/Shader';
import { ORBS } from '@/shaders/recipes';
import { ShimmerButton } from '@/components/ui/shimmer-button';
import { PROFILE, REPO_STEPS } from '@/data/portfolio';
import { soundEngine } from '@/classic/lib/sound';
import { cn } from '@/lib/utils';

export function ContactFooterSection({ onNotify }: { onNotify: (msg: string) => void }) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [plateGlow, setPlateGlow] = useState({ x: 50, y: 50 });
  const [wordLight, setWordLight] = useState(0.45);
  const wordWrapRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);

  const handleCopy = async (key: string, value: string, label: string) => {
    soundEngine.stamp();
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      onNotify(`CNC 铭牌已盖章复制${label}：${value}`);
      window.setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      onNotify(`请手动复制${label}：${value}`);
    }
  };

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

  const stopPct = Math.round(18 + wordLight * 64);
  const parallaxX = ((wordLight - 0.5) * 12).toFixed(1);

  return (
    <>
      {/* Chapter 6: CNC 阳极氧化金属铭牌联系卡 + Scrolltide WebGL2 ORBS 黑曜暖铜胶片明信片 */}
      <section
        id="contact"
        className="relative bg-[#09090B] text-[#E8E6E1] py-24 sm:py-28 border-b border-white/[0.08]"
        aria-labelledby="contactHeading"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8 items-stretch">
          {/* 左：CNC 阳极氧化铝制金属铭牌 */}
          <div
            data-cad-box=""
            data-cad-tag="PLATE // CNC-AL6061"
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setPlateGlow({
                x: Math.round(((e.clientX - r.left) / r.width) * 100),
                y: Math.round(((e.clientY - r.top) / r.height) * 100),
              });
            }}
            className="lg:col-span-6 relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/12 bg-[#111114] p-7 sm:p-9 shadow-[0_24px_70px_rgba(0,0,0,0.6)]"
          >
            {/* 四角 CNC 内六角机加工螺钉孔纹理 */}
            <span aria-hidden="true" className="absolute left-3.5 top-3.5 h-2.5 w-2.5 rounded-full border border-white/20 bg-[#09090B]" />
            <span aria-hidden="true" className="absolute right-3.5 top-3.5 h-2.5 w-2.5 rounded-full border border-white/20 bg-[#09090B]" />
            <span aria-hidden="true" className="absolute left-3.5 bottom-3.5 h-2.5 w-2.5 rounded-full border border-white/20 bg-[#09090B]" />
            <span aria-hidden="true" className="absolute right-3.5 bottom-3.5 h-2.5 w-2.5 rounded-full border border-white/20 bg-[#09090B]" />

            {/* 金属面板随鼠标移动的高光扫掠 */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                background: `radial-gradient(circle 340px at ${plateGlow.x}% ${plateGlow.y}%, rgba(232, 93, 42, 0.14), rgba(243, 240, 234, 0.04) 40%, transparent 72%)`,
              }}
            />

            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#E85D2A] uppercase font-semibold">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E85D2A]" />
                  <span>06 / CONNECT · ANODIZED NAMEPLATE</span>
                </div>
                {copiedKey && (
                  <span className="inline-flex items-center gap-1 rounded border border-[#E85D2A]/70 bg-[#E85D2A]/15 px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.14em] text-[#E85D2A]">
                    <Stamp className="h-3 w-3" />
                    <span>STAMPED</span>
                  </span>
                )}
              </div>

              <h2 id="contactHeading" className="mt-4 font-display text-3xl font-bold leading-[1.1] tracking-tight text-[#E8E6E1] sm:text-5xl">
                技术不仅是知识，
                <br />
                更是创造价值的工具。
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-7 text-[#9A9893] sm:text-base">
                如果你也对大语言模型、AI Agent、Python 自动化工作流，或者机械电子工程与机器人的结合感兴趣，欢迎来 GitHub 看看我的学习记录与练手目录，也可以按下铭牌通过微信或电话直接交流。
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <ShimmerButton
                  type="button"
                  data-cursor="打开 GitHub"
                  onClick={() => {
                    soundEngine.click();
                    window.open(PROFILE.githubUrl, '_blank', 'noopener,noreferrer');
                  }}
                  shimmerColor="#FAF8F4"
                  background="#E85D2A"
                  className="px-6 py-3.5 text-sm font-semibold border-white/15 shadow-[0_12px_32px_rgba(232,93,42,0.3)]"
                >
                  <span className="flex items-center gap-2 text-white">
                    <Github className="h-4 w-4" />
                    <span>访问 GitHub 主页</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </ShimmerButton>

                <button
                  type="button"
                  data-cursor="盖章复制"
                  onClick={() => handleCopy('github', PROFILE.githubUrl, 'GitHub 链接')}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-5 py-3.5 text-sm font-medium transition-all cursor-pointer active:scale-95',
                    copiedKey === 'github'
                      ? 'border-[#E85D2A] bg-[#E85D2A]/15 text-[#E85D2A]'
                      : 'border-white/12 bg-[#18181C] text-[#D4D2CD] hover:border-white/25 hover:text-white',
                  )}
                >
                  {copiedKey === 'github' ? <Check className="h-4 w-4 text-[#E85D2A]" /> : <Copy className="h-4 w-4" />}
                  <span>{copiedKey === 'github' ? '已印章复制' : '复制 GitHub 链接'}</span>
                </button>
              </div>
            </div>

            <div className="relative z-10 mt-8 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-6">
              <button
                type="button"
                data-copy-wechat=""
                data-cursor="压印微信"
                onClick={() => handleCopy('wechat', PROFILE.wechat, '微信号')}
                className={cn(
                  'inline-flex items-center gap-3 rounded-full border px-4 py-2.5 text-xs transition-all cursor-pointer active:scale-95',
                  copiedKey === 'wechat'
                    ? 'border-[#E85D2A] bg-[#E85D2A]/15'
                    : 'border-white/12 bg-[#18181C] hover:border-[#E85D2A]/60',
                )}
              >
                <span className="font-mono font-semibold text-[#E85D2A]">WECHAT</span>
                <span className="font-mono font-medium text-[#E8E6E1]">{PROFILE.wechat}</span>
                <span className={cn('font-mono text-[10px]', copiedKey === 'wechat' ? 'text-[#E85D2A] font-bold' : 'text-[#5C5B57]')}>
                  {copiedKey === 'wechat' ? 'STAMPED' : '点击复制'}
                </span>
              </button>

              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  data-cursor="压印手机"
                  onClick={() => handleCopy('phone', PROFILE.phone, '手机号')}
                  className={cn(
                    'inline-flex items-center gap-3 rounded-full border px-4 py-2.5 text-xs transition-all cursor-pointer active:scale-95',
                    copiedKey === 'phone'
                      ? 'border-[#E85D2A] bg-[#E85D2A]/15'
                      : 'border-white/12 bg-[#18181C] hover:border-[#E85D2A]/60',
                  )}
                >
                  <span className="font-mono font-semibold text-[#9A9893]">MOBILE</span>
                  <span className="font-mono font-medium text-[#E8E6E1]">{PROFILE.phone}</span>
                  <span className={cn('font-mono text-[10px]', copiedKey === 'phone' ? 'text-[#E85D2A] font-bold' : 'text-[#5C5B57]')}>
                    {copiedKey === 'phone' ? 'STAMPED' : '点击复制'}
                  </span>
                </button>

                <a
                  href={`tel:${PROFILE.phone}`}
                  data-cursor="一键拨号"
                  onClick={() => soundEngine.click()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E85D2A]/45 bg-[#E85D2A]/12 px-4 py-2.5 font-mono text-xs font-semibold text-[#E85D2A] hover:bg-[#E85D2A] hover:text-white transition-colors"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>拨号</span>
                </a>
              </div>
            </div>
          </div>

          {/* 右：Scrolltide WebGL2 ORBS 黑曜暖铜胶片极光明信片 */}
          <div
            data-cad-box=""
            data-cad-tag="SHADER // ORBS.GLSL"
            className="lg:col-span-6 relative min-h-[340px] rounded-3xl overflow-hidden border border-white/[0.09] bg-[#09090B] shadow-[0_24px_70px_rgba(0,0,0,0.55)]"
          >
            <Shader
              fragment={ORBS}
              period={10}
              className="absolute inset-0 h-full w-full"
              fallback="radial-gradient(circle at 60% 40%, rgba(232,93,42,0.34), #09090B 72%)"
              label="Scrolltide WebGL2 黑曜暖铜胶片明信片"
            />
            <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8 bg-gradient-to-t from-[#09090B]/92 via-[#09090B]/28 to-[#09090B]/40">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border border-white/15 bg-[#09090B]/80 px-3 py-1 font-mono text-[11px] font-medium text-[#E8E6E1] backdrop-blur-md">
                  SCROLLTIDE WEBGL2 SHADER // ORBS
                </span>
                <span className="rounded-full bg-[#09090B]/70 px-2.5 py-0.5 font-mono text-[11px] text-[#9A9893] backdrop-blur-sm">
                  {PROFILE.coordinates}
                </span>
              </div>

              <div className="rounded-2xl border border-white/12 bg-[#111114]/88 p-5 backdrop-blur-xl">
                <p className="font-mono text-[11px] tracking-[0.14em] text-[#E85D2A] uppercase font-semibold">WORKBENCH POSTCARD</p>
                <p className="mt-2 font-sans text-lg sm:text-xl font-bold tracking-tight text-[#E8E6E1]">
                  石家庄铁道大学 · 机械电子工程 <span className="mx-1 text-[#E85D2A]">×</span> 石铁大 AI Lab
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9A9893]">
                  开源组件实装：21st.dev Spline 3D 追视雕塑、Three.js RobotExpressive.glb、X-Ray CAD 工程透视、Web Audio 硬件音效合成器、Aceternity UI（Spotlight / 3D Card / Timeline / BackgroundBeams / FloatingDock）、Magic UI（AnimatedBeam / BorderBeam / ShimmerButton / MagicCard / NumberTicker / Marquee）、Scrolltide WebGL2（ORBS &amp; CONTOURS）与 Fontshare。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Monumental Footer (footer.design · 拉丝钛银交互光感建筑大页脚) */}
      <footer
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          if (r.width > 0) setWordLight(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)));
        }}
        className="bg-[#0D0D10] text-[#E8E6E1] pt-16 pb-20 sm:pb-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 border-b border-white/[0.08] pb-12 sm:grid-cols-3">
            <div>
              <h3 className="font-mono text-[11px] tracking-[0.18em] text-[#5C5B57] uppercase">01 / 网站章节</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#9A9893]">
                <li><a href="#hero" onClick={() => soundEngine.click()} className="hover:text-[#E85D2A] transition-colors">00 · Spline 3D 追视取景控制台</a></li>
                <li><a href="#manifesto" onClick={() => soundEngine.click()} className="hover:text-[#E85D2A] transition-colors">01 · 黑曜工程宣言与谐波齿轮仪</a></li>
                <li><a href="#pavilions" onClick={() => soundEngine.click()} className="hover:text-[#E85D2A] transition-colors">02 · 黑曜线稿展馆与 CV 锁定</a></li>
                <li><a href="#robot-lab" onClick={() => soundEngine.click()} className="hover:text-[#E85D2A] transition-colors">03 · 黑曜 3D 骨骼与热敏实验室</a></li>
                <li><a href="#ai-lab" onClick={() => soundEngine.click()} className="hover:text-[#E85D2A] transition-colors">04 · 石铁大 AI Lab 地形特展</a></li>
                <li><a href="#roadmap" onClick={() => soundEngine.click()} className="hover:text-[#E85D2A] transition-colors">05 · 成长路线与实操目录</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] tracking-[0.18em] text-[#5C5B57] uppercase">02 / 仓库练手目录</h3>
              <ul className="mt-4 space-y-2.5 font-mono text-xs text-[#9A9893]">
                {REPO_STEPS.map((r) => (
                  <li key={r.dir}>
                    <a
                      href={r.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => soundEngine.click()}
                      className="inline-flex items-center gap-1.5 hover:text-[#E85D2A] transition-colors group"
                    >
                      <span>{r.dir}</span>
                      <span className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] tracking-[0.18em] text-[#5C5B57] uppercase">03 / 生态组件溯源</h3>
              <p className="mt-4 text-xs leading-6 text-[#9A9893]">
                3D 引擎：21st.dev (serafim/splite) 追视雕塑、Three.js RobotExpressive.glb。
                <br />
                UI 组件：Aceternity UI、Magic UI 官方源码注册表直接安装。
                <br />
                着色器与排版：Scrolltide WebGL2（ORBS &amp; CONTOURS）、Web Audio API、Fontshare (Clash Display / Satoshi / Cabinet Grotesk)。
              </p>
            </div>
          </div>

          {/* 随指针横扫泛起拉丝钛金光学反射与微视差的撑满字标 */}
          <div ref={wordWrapRef} className="w-full overflow-hidden py-6" aria-hidden="true">
            <span
              ref={wordRef}
              style={{
                backgroundImage: `linear-gradient(108deg, #32312E 0%, #9A9893 ${Math.max(8, stopPct - 18)}%, #F3F0EA ${stopPct}%, #E85D2A ${Math.min(92, stopPct + 16)}%, #32312E 100%)`,
                transform: `translate3d(${parallaxX}px, 0, 0)`,
              }}
              className="inline-block whitespace-nowrap font-display font-bold leading-[0.86] tracking-[-0.04em] bg-clip-text text-transparent transition-[transform] duration-150 ease-out"
            >
              {PROFILE.englishName}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6 font-mono text-xs text-[#9A9893]">
            <span>© 2026 {PROFILE.name} · {PROFILE.handle}</span>
            <div className="flex items-center gap-5">
              <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#E8E6E1]">GitHub</a>
              <a href={`tel:${PROFILE.phone}`} className="hover:text-[#E8E6E1]">{PROFILE.phone}</a>
              <button
                type="button"
                onClick={() => {
                  soundEngine.click();
                  const lenis = (window as unknown as { __lenis?: { scrollTo: (v: number) => void } }).__lenis;
                  if (lenis) lenis.scrollTo(0);
                  else window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#111114] px-3.5 py-1.5 text-[#E8E6E1] hover:border-[#E85D2A] hover:bg-[#E85D2A] hover:text-white transition-colors cursor-pointer"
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
