import { HeroCinema } from '@/sections/HeroCinema';
import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ScrollCinemaRail } from '@/components/ScrollCinemaRail';
import { BlueprintHudOverlay } from '@/components/BlueprintHudOverlay';
import { ManifestoSection } from '@/sections/ManifestoSection';
import { RobotLabSection } from '@/sections/RobotLabSection';
import { PavilionsSection } from '@/sections/PavilionsSection';
import { AILabSection } from '@/sections/AILabSection';
import { RoadmapSection } from '@/sections/RoadmapSection';
import { ContactFooterSection } from '@/sections/ContactFooterSection';
import { CommandPalette } from '@/components/CommandPalette';
import type { RobotAction, RobotMood } from '@/components/RobotExpressiveStage';
import { soundEngine } from '@/lib/sound';

export function App() {
  const [robotAction, setRobotAction] = useState<RobotAction>('Wave');
  const [robotMood, setRobotMood] = useState<RobotMood>('Neutral');
  const [cmdOpen, setCmdOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [xrayMode, setXrayMode] = useState(false);
  const [scanPulseId, setScanPulseId] = useState(0);
  const [muted, setMuted] = useState(() => soundEngine.isMuted());

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  const toggleXray = useCallback(() => {
    setXrayMode(!xrayMode);
    soundEngine.relay(!xrayMode);
    if (!xrayMode) {
      soundEngine.scan();
      setScanPulseId((id) => id + 1);
    }
    setToastMsg(xrayMode ? '已退出蓝图模式' : '已开启蓝图模式，按 X 退出');
  }, [xrayMode]);

  const triggerOverrideScan = useCallback(() => {
    soundEngine.scan();
    setScanPulseId((id) => id + 1);
    setToastMsg('OVERRIDE ACCEPTED · 全视口激光校准扫描已激活');
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
    setToastMsg(nextMuted ? '音效已关闭' : '音效已开启');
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

  // 全局 ⌘K / Ctrl+K 打开终端 + 单键 X 切换 X-Ray CAD 蓝图
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('#pavilions [role=dialog]')) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        soundEngine.click();
        setCmdOpen((v) => !v);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement | null)?.isContentEditable)
        return;
      if (e.key.toLowerCase() === 'x') {
        e.preventDefault();
        toggleXray();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleXray]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#09090B] text-[#E8E6E1]">
        <ScrollCinemaRail />
        <BlueprintHudOverlay xrayMode={xrayMode} scanPulseId={scanPulseId} onExitXray={toggleXray} />

        <main>
          <HeroCinema
            onOpenCmd={() => setCmdOpen(true)}
            xrayMode={xrayMode}
            onToggleXray={toggleXray}
            muted={muted}
            onToggleMute={handleToggleMute}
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
