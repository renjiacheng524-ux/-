import { useEffect, useState } from 'react';

interface BlueprintHudOverlayProps {
  xrayMode: boolean;
  scanPulseId: number;
  onExitXray?: () => void;
}

const RULER_TICKS = Array.from({ length: 24 }, (_, i) => i * 50);

/**
 * 全局 X-Ray CAD 工程蓝图透视叠层 + 信号铜橙激光扫描帘幕
 * 全层保持 pointer-events-none（除退出微按钮），绝不阻塞鼠标与键盘交互
 */
export function BlueprintHudOverlay({ xrayMode, scanPulseId, onExitXray }: BlueprintHudOverlayProps) {
  const [cursor, setCursor] = useState({ x: 720, y: 450, active: false });
  const [laserKey, setLaserKey] = useState<number>(0);

  useEffect(() => {
    if (scanPulseId <= 0) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    setLaserKey(scanPulseId);
    const timer = window.setTimeout(() => setLaserKey(0), 720);
    return () => window.clearTimeout(timer);
  }, [scanPulseId]);

  useEffect(() => {
    if (!xrayMode) return;
    const onMove = (e: MouseEvent) => {
      setCursor({ x: Math.round(e.clientX), y: Math.round(e.clientY), active: true });
    };
    const onLeave = () => setCursor((prev) => ({ ...prev, active: false }));
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [xrayMode]);

  return (
    <>
      {laserKey > 0 && (
        <div
          key={laserKey}
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[85] animate-laser-sweep"
        >
          <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#E85D2A] to-transparent shadow-[0_0_24px_rgba(232,93,42,0.95)]" />
          <div className="h-24 w-full bg-gradient-to-b from-[#E85D2A]/16 via-[#E85D2A]/4 to-transparent" />
        </div>
      )}

      {xrayMode && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[75]">
          {/* 顶部 1px 毫米刻度基准尺 */}
          <div className="hidden md:flex fixed inset-x-0 top-0 h-5 items-end justify-between border-b border-[#E85D2A]/30 bg-[#07090D]/80 px-6 font-mono text-[8px] text-[#E85D2A]/80 backdrop-blur-[2px]">
            {RULER_TICKS.map((mm) => (
              <div key={mm} className="flex flex-col items-center">
                <span>{String(mm).padStart(4, '0')}</span>
                <span className="h-1.5 w-[1px] bg-[#E85D2A]/60" />
              </div>
            ))}
          </div>

          {/* 左侧纵向分度标尺 */}
          <div className="hidden md:flex fixed inset-y-6 left-0 w-5 flex-col justify-between border-r border-[#E85D2A]/25 bg-[#07090D]/70 py-6 font-mono text-[8px] text-[#9A9893]">
            {['000', '180', '360', '540', '720', '900'].map((mark) => (
              <div key={mark} className="flex items-center gap-0.5">
                <span className="h-[1px] w-1.5 bg-[#E85D2A]/60" />
                <span className="origin-center -rotate-90 text-[7px]">{mark}</span>
              </div>
            ))}
          </div>

          {/* 实时跟随指针的工程基准十字丝 */}
          {cursor.active && (
            <>
              <div
                style={{ top: `${cursor.y}px` }}
                className="pointer-events-none fixed inset-x-0 hidden md:block h-[1px] bg-[#E85D2A]/22"
              />
              <div
                style={{ left: `${cursor.x}px` }}
                className="pointer-events-none fixed inset-y-0 hidden md:block w-[1px] bg-[#E85D2A]/22"
              />
            </>
          )}

          {/* 底部 X-Ray 状态条 */}
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 pointer-events-auto flex items-center gap-3 rounded-full border border-[#E85D2A]/55 bg-[#07090D]/92 px-4 py-1.5 font-mono text-[10px] tracking-[0.12em] text-[#F3F0EA] shadow-[0_12px_34px_rgba(0,0,0,0.65)] backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E85D2A] animate-pulse" />
            <span className="whitespace-nowrap">
              X-RAY CAD BLUEPRINT ACTIVE · X:{String(cursor.x).padStart(4, '0')} Y:{String(cursor.y).padStart(4, '0')}
            </span>
            {onExitXray && (
              <button
                type="button"
                onClick={onExitXray}
                className="rounded border border-[#E85D2A]/50 bg-[#E85D2A]/15 px-2 py-0.5 text-[10px] text-[#E85D2A] hover:bg-[#E85D2A] hover:text-white transition-colors cursor-pointer"
              >
                [X] EXIT
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
