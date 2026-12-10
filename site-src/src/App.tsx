import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import Lenis from 'lenis';
import { Bot, Compass, Cpu, Flame, Home, Layers, Mail, Terminal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FloatingDock } from '@/components/ui/floating-dock';
import { ScrollCinemaRail } from '@/components/ScrollCinemaRail';
import { MagneticCursor } from '@/components/MagneticCursor';
import { HeroCinema } from '@/sections/HeroCinema';
import { ManifestoSection } from '@/sections/ManifestoSection';
import { RobotLabSection } from '@/sections/RobotLabSection';
import { PavilionsSection } from '@/sections/PavilionsSection';
import { AILabSection } from '@/sections/AILabSection';
import { RoadmapSection } from '@/sections/RoadmapSection';
import { ContactFooterSection } from '@/sections/ContactFooterSection';
import { CommandPalette } from '@/components/CommandPalette';
import type { RobotAction, RobotMood } from '@/components/RobotExpressiveStage';

export function App() {
  const [robotAction, setRobotAction] = useState<RobotAction>('Wave');
  const [robotMood, setRobotMood] = useState<RobotMood>('Neutral');
  const [cmdOpen, setCmdOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showDock, setShowDock] = useState(false);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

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
      if (!hash || hash === '#cmd' || hash.length <= 1) return;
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

  // 全局 ⌘K / Ctrl+K 快捷键
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const dockItems = [
    { title: '首页 3D', icon: <Home className="h-full w-full" />, href: '#hero' },
    { title: '工程宣言', icon: <Compass className="h-full w-full text-[#FF5A36]" />, href: '#manifesto' },
    { title: '视觉展馆', icon: <Layers className="h-full w-full text-[#0EA5E9]" />, href: '#pavilions' },
    { title: '3D 实验室', icon: <Bot className="h-full w-full text-[#10B981]" />, href: '#robot-lab' },
    { title: 'AI Lab', icon: <Flame className="h-full w-full text-[#8B5CF6]" />, href: '#ai-lab' },
    { title: '成长路线', icon: <Cpu className="h-full w-full text-[#F59E0B]" />, href: '#roadmap' },
    { title: '联系我', icon: <Mail className="h-full w-full" />, href: '#contact' },
    {
      title: '指令 ⌘K',
      icon: <Terminal className="h-full w-full text-[#FF5A36]" />,
      href: '#cmd',
      onClick: () => setCmdOpen(true),
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-[#FAF8F4] text-[#141418]">
      <ScrollCinemaRail />
      <MagneticCursor />
      <main>
        <HeroCinema onOpenCmd={() => setCmdOpen(true)} />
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

      {/* Aceternity UI FloatingDock：桌面端滚动离首屏后自顶部优雅浮现，移动端右下角独立折叠胶囊 */}
      <div
        className={cn(
          'pointer-events-none fixed inset-x-0 top-4 z-40 hidden md:flex justify-center px-4 transition-all duration-300',
          showDock ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4',
        )}
      >
        <div className={showDock ? 'pointer-events-auto' : 'pointer-events-none'}>
          <FloatingDock
            items={dockItems}
            desktopClassName="border border-black/10 bg-white/88 backdrop-blur-xl shadow-[0_14px_42px_rgba(15,23,42,0.09)]"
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
        <FloatingDock
          items={dockItems}
          desktopClassName="hidden"
          mobileClassName="block"
        />
      </div>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onRobotAction={setRobotAction}
        onNotify={notify}
      />

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-5 z-50 max-w-sm rounded-xl border border-[#FF5A36]/30 bg-white/95 px-4 py-3 text-xs text-[#141418] shadow-xl backdrop-blur-md"
        >
          {toastMsg}
        </div>
      )}
    </div>
    </MotionConfig>
  );
}

export default App;
