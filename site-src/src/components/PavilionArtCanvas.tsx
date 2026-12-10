import { useEffect, useRef } from 'react';

export type PavilionVisualId = 'agent' | 'mech' | 'python' | 'llm' | 'workflow';

export function PavilionArtCanvas({
  variant,
  className = '',
}: {
  variant: PavilionVisualId;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let onScreen = true;
    let raf = 0;
    let t = 1.6;
    let w = 0;
    let h = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (time: number) => {
      if (w <= 0 || h <= 0) return;
      ctx.clearRect(0, 0, w, h);

      // 深邃微暖渐变基底
      const base = ctx.createRadialGradient(w * 0.65, h * 0.35, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
      base.addColorStop(0, '#17131A');
      base.addColorStop(0.55, '#0B0B10');
      base.addColorStop(1, '#060609');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);

      if (variant === 'agent') {
        // 多智能体光学星团与贝塞尔信号脉冲
        const cx = w * 0.64;
        const cy = h * 0.38;
        const nodes = [
          { x: cx - w * 0.22, y: cy - h * 0.14, r: 8, c: '#FFB347' },
          { x: cx + w * 0.18, y: cy - h * 0.18, r: 7, c: '#7DD3FC' },
          { x: cx, y: cy, r: 14, c: '#FF5A26' },
          { x: cx - w * 0.16, y: cy + h * 0.18, r: 7, c: '#FF8C5A' },
          { x: cx + w * 0.22, y: cy + h * 0.14, r: 8, c: '#34D399' },
        ];
        // 光圈涟漪
        for (let k = 0; k < 3; k++) {
          const rr = 46 + k * 42 + Math.sin(time * 0.9 + k) * 4;
          ctx.beginPath();
          ctx.arc(cx, cy, rr, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 90, 38, ${0.22 - k * 0.055})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        nodes.forEach((n, idx) => {
          if (idx === 2) return;
          const midX = (n.x + cx) * 0.5;
          const midY = (n.y + cy) * 0.5 + (idx % 2 === 0 ? -24 : 24);
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.quadraticCurveTo(midX, midY, cx, cy);
          ctx.strokeStyle = 'rgba(255, 179, 71, 0.32)';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // 移动光包
          const u = ((time * 0.42 + idx * 0.27) % 1);
          const px = (1 - u) * (1 - u) * n.x + 2 * (1 - u) * u * midX + u * u * cx;
          const py = (1 - u) * (1 - u) * n.y + 2 * (1 - u) * u * midY + u * u * cy;
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#FFF4E6';
          ctx.fill();
        });
        nodes.forEach((n, idx) => {
          const aura = ctx.createRadialGradient(n.x, n.y, 1, n.x, n.y, n.r * 3.8);
          aura.addColorStop(0, idx === 2 ? 'rgba(255, 90, 38, 0.55)' : 'rgba(255, 179, 71, 0.25)');
          aura.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r * 3.8, 0, Math.PI * 2);
          ctx.fill();

          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fillStyle = n.c;
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.65)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        });
      } else if (variant === 'mech') {
        // 精密多环行星机械截面 + 暖橙激光 LiDAR 扫描扇区
        const cx = w * 0.68;
        const cy = h * 0.4;
        const maxR = Math.min(w, h) * 0.44;
        // 扫描扇区
        const sweep = time * 0.7;
        const sector = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR * 1.15);
        sector.addColorStop(0, 'rgba(255, 90, 38, 0.42)');
        sector.addColorStop(1, 'rgba(255, 90, 38, 0)');
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, maxR * 1.15, sweep, sweep + 0.68);
        ctx.closePath();
        ctx.fillStyle = sector;
        ctx.fill();

        [maxR, maxR * 0.74, maxR * 0.46, maxR * 0.22].forEach((r, idx) => {
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.strokeStyle = idx === 1 ? 'rgba(255, 140, 90, 0.72)' : 'rgba(255, 255, 255, 0.24)';
          ctx.lineWidth = idx === 0 ? 2 : 1.1;
          ctx.stroke();
        });
        for (let i = 0; i < 36; i++) {
          const a = (i / 36) * Math.PI * 2 + time * 0.14;
          const r1 = maxR * 0.96;
          const r2 = maxR * (i % 3 === 0 ? 1.07 : 1.02);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
          ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
          ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 90, 38, 0.85)' : 'rgba(255, 255, 255, 0.26)';
          ctx.lineWidth = i % 3 === 0 ? 1.8 : 1;
          ctx.stroke();
        }
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2 + time * 0.16;
          const rx = cx + Math.cos(a) * maxR * 0.74;
          const ry = cy + Math.sin(a) * maxR * 0.74;
          ctx.beginPath();
          ctx.arc(rx, ry, i % 3 === 0 ? 3.2 : 2, 0, Math.PI * 2);
          ctx.fillStyle = i % 3 === 0 ? '#FFB347' : 'rgba(255,255,255,0.52)';
          ctx.fill();
        }
      } else if (variant === 'python') {
        // 多镀膜机器视觉镜头校准圈 + 动态目标锁定十字
        const cx = w * 0.5;
        const cy = h * 0.5;
        const baseR = Math.min(w, h) * 0.36;
        [1, 0.78, 0.55, 0.32].forEach((m, idx) => {
          ctx.beginPath();
          ctx.arc(cx, cy, baseR * m, 0, Math.PI * 2);
          ctx.strokeStyle =
            idx === 1
              ? 'rgba(56, 189, 248, 0.55)'
              : idx === 2
                ? 'rgba(255, 90, 38, 0.62)'
                : 'rgba(255, 255, 255, 0.18)';
          ctx.lineWidth = idx === 2 ? 1.8 : 1;
          ctx.stroke();
        });
        const tx = cx + Math.cos(time * 0.85) * baseR * 0.42;
        const ty = cy + Math.sin(time * 1.1) * baseR * 0.32;
        ctx.strokeStyle = 'rgba(255, 179, 71, 0.7)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tx - 16, ty);
        ctx.lineTo(tx + 16, ty);
        ctx.moveTo(tx, ty - 16);
        ctx.lineTo(tx, ty + 16);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(tx, ty, 6, 0, Math.PI * 2);
        ctx.strokeStyle = '#FF5A26';
        ctx.stroke();
      } else if (variant === 'llm') {
        // 棱柱谐波干涉光幕
        for (let band = 0; band < 7; band++) {
          ctx.beginPath();
          for (let x = 0; x <= w; x += 8) {
            const nx = x / w;
            const amp = h * (0.14 + band * 0.015);
            const y =
              h * 0.52 +
              Math.sin(nx * 5.2 + time * 0.8 + band * 0.55) * amp * 0.55 +
              Math.cos(nx * 2.8 - time * 0.45 + band * 0.3) * amp * 0.35;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle =
            band % 3 === 0
              ? 'rgba(255, 90, 38, 0.58)'
              : band % 3 === 1
                ? 'rgba(255, 179, 71, 0.42)'
                : 'rgba(125, 211, 252, 0.36)';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      } else {
        // 自动化继电器精密矩阵列阵（Braun / Teenage Engineering）
        const cols = 8;
        const rows = 4;
        const gapX = w / (cols + 1);
        const gapY = h / (rows + 1);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = gapX * (c + 1);
            const y = gapY * (r + 1);
            const phase = Math.sin(time * 2.2 - c * 0.55 - r * 0.7);
            const hot = phase > 0.58;
            ctx.beginPath();
            ctx.roundRect(x - 10, y - 6, 20, 12, 4);
            ctx.fillStyle = hot ? 'rgba(255, 90, 38, 0.82)' : 'rgba(255, 255, 255, 0.05)';
            ctx.fill();
            ctx.strokeStyle = hot ? '#FFB347' : 'rgba(255, 255, 255, 0.14)';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        onScreen = entries[entries.length - 1].isIntersecting;
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);
    const ro = new ResizeObserver(() => {
      resize();
      drawFrame(t);
    });
    ro.observe(canvas);

    resize();
    drawFrame(t);

    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) * 0.001);
      last = now;
      if (onScreen && !reduced && !document.hidden) {
        t += dt;
        drawFrame(t);
      }
      raf = requestAnimationFrame(loop);
    };
    if (!reduced) {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [variant]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`block h-full w-full ${className}`} />;
}
