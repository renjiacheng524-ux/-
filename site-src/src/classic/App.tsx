import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import Lenis from 'lenis';
import { EditionLink } from '@/components/EditionLink';
import { Bot, Compass, Cpu, Flame, Home, Layers, Mail, ScanLine, Terminal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FloatingDock } from '@/components/ui/floating-dock';
import { ScrollCinemaRail } from '@/components/ScrollCinemaRail';
import { MagneticCursor } from '@/components/MagneticCursor';
import { BlueprintHudOverlay } from '@/classic/components/BlueprintHudOverlay';
import { HeroCinema, type StudioLightMode } from '@/classic/sections/HeroCinema';
import { ManifestoSection } from '@/classic/sections/ManifestoSection';
import { RobotLabSection } from '@/classic/sections/RobotLabSection';
import { PavilionsSection } from '@/classic/sections/PavilionsSection';
import { AILabSection } from '@/classic/sections/AILabSection';
import { RoadmapSection } from '@/classic/sections/RoadmapSection';
import { ContactFooterSection } from '@/classic/sections/ContactFooterSection';
import { CommandPalette } from '@/classic/components/CommandPalette';
import type { RobotAction, RobotMood } from '@/classic/components/RobotExpressiveStage';
import { soundEngine } from '@/classic/lib/sound';

export function App() {
  const [robotAction, setRobotAction] = useState<RobotAction>('Wave');
  const [robotMood, setRobotMood] = useState<RobotMood>('Neutral');
  const [cmdOpen, setCmdOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showDock, setShowDock] = useState(false);
  const [xrayMode, setXrayMode] = useState(false);
  const [scanPulseId, setScanPulseId] = useState(0);
  const [studioLight, setStudioLight] = useState<StudioLightMode>('studio');
  const [muted, setMuted] = useState(() => soundEngine.isMuted());

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  const toggleXray = useCallback(() => {
    setXrayMode((prev) => {
      const next = !prev;
      soundEngine.relay(next);
      if (next) {
        soundEngine.scan();
        setScanPulseId((id) => id + 1);
      }
      setToastMsg(next ? '已切换至 X-Ray 工程蓝图透视模式（按 X 键还原）' : '已还原实体工业画廊模式');
      return next;
    });
  }, []);

  const triggerOverrideScan = useCallback(() => {
    soundEngine.scan();
    setScanPulseId((id) => id + 1);
    setStudioLight('copper');
    setToastMsg('OVERRIDE ACCEPTED · 全视口激光校准扫描已激活');
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
    setToastMsg(nextMuted ? '已静音精密硬件微音效' : '已开启精密硬件微音效');
  }, []);

  useEffect(() => {
    return soundEngine.subscribe(() => setMuted(soundEngine.isMuted()));
  }, []);

  useEffect(() => {
    document.documentElement.dataset.xray = xrayMode ? 'on' : 'off';
    return () => {
      delete document.documentElement.dataset.xray;
    };
  }, [xrayMode]);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  // Lenis 惯性平滑滚动 + 锚点平滑接管 + 顶栏 Dock 显隐监听
  useEffect(() => {
    const onScroll = () => setShowDock(window.scrollY > 460);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | null = null;
    let raf = 0;

    if (!reduced) {
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
      const loop = (time: number) => {
        lenis?.raf(time);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    const onAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!target) return;
      const hash = target.getAttribute('href');
      if (!hash || hash === '#cmd' || hash === '#xray' || hash.length <= 1) return;
      const dest = document.getElementById(hash.slice(1));
      if (!dest) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(dest, { offset: -72 });
      } else {
        const y = dest.getBoundingClientRect().top + window.scrollY - 72;
        window.scrollTo({ top: Math.max(0, y), behavior: reduced ? 'auto' : 'smooth' });
      }
    };
    document.addEventListener('click', onAnchorClick);

    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onAnchorClick);
      cancelAnimationFrame(raf);
      if (lenis) {
        lenis.destroy();
        delete (window as unknown as { __lenis?: Lenis }).__lenis;
      }
    };
  }, []);

  // 全局 ⌘K / Ctrl+K 打开终端 + 单键 X 切换 X-Ray CAD 蓝图
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        soundEngine.click();
        setCmdOpen((v) => !v);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement | null)?.isContentEditable) return;
      if (e.key.toLowerCase() === 'x') {
        e.preventDefault();
        toggleXray();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleXray]);

  const dockItems = [
    { title: '首屏 3D', icon: <Home className="h-full w-full" />, href: '#hero' },
    { title: '工程宣言', icon: <Compass className="h-full w-full" />, href: '#manifesto' },
    { title: '探索展馆', icon: <Layers className="h-full w-full" />, href: '#pavilions' },
    { title: '3D 实验室', icon: <Bot className="h-full w-full" />, href: '#robot-lab' },
    { title: 'AI Lab', icon: <Flame className="h-full w-full" />, href: '#ai-lab' },
    { title: '成长路线', icon: <Cpu className="h-full w-full" />, href: '#roadmap' },
    { title: '联系铭牌', icon: <Mail className="h-full w-full" />, href: '#contact' },
    {
      title: 'X-Ray [X]',
      icon: <ScanLine className={cn('h-full w-full', xrayMode && 'text-[#E85D2A]')} />,
      href: '#xray',
      onClick: toggleXray,
    },
    {
      title: 'RJC-OS ⌘K',
      icon: <Terminal className="h-full w-full text-[#E85D2A]" />,
      href: '#cmd',
      onClick: () => {
        soundEngine.click();
        setCmdOpen(true);
      },
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#09090B] text-[#E8E6E1]">
        <ScrollCinemaRail />
        <MagneticCursor />
        <BlueprintHudOverlay xrayMode={xrayMode} scanPulseId={scanPulseId} onExitXray={toggleXray} />

        <main>
          <HeroCinema
            onOpenCmd={() => setCmdOpen(true)}
            xrayMode={xrayMode}
            onToggleXray={toggleXray}
            muted={muted}
            onToggleMute={handleToggleMute}
            studioLight={studioLight}
            onStudioLightChange={setStudioLight}
          />
          <ManifestoSection />
          <PavilionsSection />
          <RobotLabSection
            robotAction={robotAction}
            robotMood={robotMood}
            onActionChange={setRobotAction}
            onMoodChange={setRobotMood}
            onNotify={notify}
          />
          <AILabSection onCelebrate={() => notify('石铁大 AI Lab，一起把想法做成真实的作品！')} />
          <RoadmapSection />
          <ContactFooterSection onNotify={notify} />
        </main>

        {/* Aceternity UI FloatingDock：黑曜阳极铝磨砂悬浮控制台 */}
        <div
          className={cn(
            'pointer-events-none fixed inset-x-0 top-4 z-40 hidden md:flex justify-center px-4 transition-all duration-300',
            showDock ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4',
          )}
        >
          <div className={showDock ? 'pointer-events-auto' : 'pointer-events-none'}>
            <FloatingDock
              items={dockItems}
              desktopClassName="border border-white/12 bg-[#111114]/90 backdrop-blur-xl shadow-[0_18px_48px_rgba(0,0,0,0.55)]"
              mobileClassName="hidden"
            />
          </div>
        </div>

        <div
          className={cn(
            'fixed bottom-4 right-4 z-40 md:hidden transition-all duration-300',
            showDock ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none',
          )}
        >
          <FloatingDock items={dockItems} desktopClassName="hidden" mobileClassName="block" />
        </div>

        {showDock && <EditionLink to="express" floating />}
        <CommandPalette
          open={cmdOpen}
          onClose={() => setCmdOpen(false)}
          onRobotAction={setRobotAction}
          onNotify={notify}
          xrayMode={xrayMode}
          onToggleXray={toggleXray}
          muted={muted}
          onToggleMute={handleToggleMute}
          onOverrideScan={triggerOverrideScan}
        />

        {toastMsg && (
          <div
            role="status"
            aria-live="polite"
            className="fixed top-20 right-5 z-50 max-w-sm rounded-xl border border-[#E85D2A]/45 bg-[#111114]/95 px-4 py-3 font-mono text-xs text-[#F3F0EA] shadow-[0_14px_38px_rgba(0,0,0,0.6)] backdrop-blur-md"
          >
            {toastMsg}
          </div>
        )}
      </div>
    </MotionConfig>
  );
}

export default App;
