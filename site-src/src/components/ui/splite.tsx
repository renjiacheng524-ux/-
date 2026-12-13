import { useEffect, useRef, useState } from 'react';
import { Application } from '@splinetool/runtime';
import { cn } from '@/lib/utils';

interface SplineSceneProps {
  scene: string;
  className?: string;
  poster?: string;
  onLoad?: () => void;
}

/**
 * 21st.dev `serafim/splite` 真实 Spline 3D 场景播放器（直接运行本地打包的 .splinecode，零 Next.js 限制）
 */
export function SplineScene({ scene, className, onLoad, poster }: SplineSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let app: Application | null = null;

    try {
      // Keep @splinetool/modelling-wasm aligned with @splinetool/runtime 1.12.98.
      app = new Application(canvas, { wasmPath: './models' });
      app
        .load(scene)
        .then(() => {
          if (disposed) return;
          try {
            app?.setGlobalEvents(true);
          } catch {
            /* noop */
          }
          setReady(true);
          onLoad?.();
        })
        .catch((err) => {
          console.warn('[SplineScene] failed to load scene:', err);
          if (!disposed) setFailed(true);
        });
    } catch (err) {
      console.warn('[SplineScene] WebGL init failed:', err);
      setFailed(true);
    }

    return () => {
      disposed = true;
      try {
        app?.dispose();
      } catch {
        /* noop */
      }
    };
  }, [scene, onLoad]);

  return (
    <div className={cn('relative w-full h-full overflow-hidden', className)}>
      {poster && (!ready || failed) && (
        <img src={poster} className="absolute inset-0 h-full w-full object-contain" alt="黑色追视机器人" />
      )}
      {!poster && !ready && !failed && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="h-9 w-9 rounded-full border-2 border-[#E85D2A]/30 border-t-[#E85D2A] animate-spin" />
        </div>
      )}
      {!poster && failed && (
        <div role="status" className="absolute inset-0 grid place-items-center text-sm text-zinc-300">
          模型暂不可用，请切换至机械核心
        </div>
      )}
      <canvas
        ref={canvasRef}
        className={cn(
          'block w-full h-full transition-opacity duration-700',
          ready ? 'opacity-100' : 'opacity-0',
        )}
      />
    </div>
  );
}
