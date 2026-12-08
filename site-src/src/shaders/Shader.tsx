import { useEffect, useRef, type CSSProperties } from 'react';
import { mountShader, type ShaderHandle } from './runtime';

export interface ShaderProps {
  fragment: string;
  period?: number;
  seed?: number;
  speed?: number;
  maxDpr?: number;
  progress?: number;
  fallback?: string;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

export function Shader({
  fragment,
  period = 10,
  seed = 1,
  speed = 1,
  maxDpr = 2,
  progress,
  fallback,
  label,
  className,
  style,
}: ShaderProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<ShaderHandle | null>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const h = mountShader(el, { fragment, period, seed, maxDpr });
    handle.current = h;
    return () => {
      h?.stop();
      handle.current = null;
    };
  }, [fragment, period, seed, maxDpr]);

  useEffect(() => handle.current?.setSpeed(speed), [speed]);
  useEffect(() => handle.current?.setProgress(progress ?? null), [progress]);

  return (
    <canvas
      ref={canvas}
      className={className}
      data-period={period / speed}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ display: 'block', width: '100%', height: '100%', background: fallback, ...style }}
    />
  );
}
