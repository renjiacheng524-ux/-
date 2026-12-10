import { useEffect, useRef } from 'react';

export type PavilionVisualId = 'agent' | 'mech' | 'python' | 'llm' | 'workflow';

export interface CanvasPointer {
  x: number;
  y: number;
  active: boolean;
}

export function PavilionArtCanvas({
  variant,
  pointer,
  className = '',
}: {
  variant: PavilionVisualId;
  pointer?: CanvasPointer;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<CanvasPointer>({ x: 0.55, y: 0.44, active: false });

  useEffect(() => {
    if (pointer) {
      pointerRef.current = pointer;
    } else {
      pointerRef.current = { x: 0.55, y: 0.44, active: false };
    }
  }, [pointer]);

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

    const drawGrid = (step: number) => {
      ctx.strokeStyle = 'rgba(243, 240, 234, 0.065)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    };

    const drawFrame = (time: number) => {
      if (w <= 0 || h <= 0) return;
      ctx.clearRect(0, 0, w, h);

      // 深石墨建筑制图基底 + 单色微弱铜橙光学晕影
      ctx.fillStyle = '#0C0C0F';
      ctx.fillRect(0, 0, w, h);

      const glow = ctx.createRadialGradient(w * 0.64, h * 0.36, 8, w * 0.64, h * 0.36, Math.max(w, h) * 0.72);
      glow.addColorStop(0, 'rgba(232, 93, 42, 0.14)');
      glow.addColorStop(0.55, 'rgba(243, 240, 234, 0.03)');
      glow.addColorStop(1, 'rgba(12, 12, 15, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      drawGrid(32);

      const ptr = pointerRef.current;
      const px = ptr.x * w;
      const py = ptr.y * h;

      if (variant === 'agent') {
        // 多智能体星团拓扑：钛银轨道 + 铜橙枢纽与信息数据包
        const cx = ptr.active ? w * 0.6 + (px - w * 0.6) * 0.12 : w * 0.62;
        const cy = ptr.active ? h * 0.38 + (py - h * 0.38) * 0.12 : h * 0.38;
        const nodes = [
          { x: w * 0.36, y: h * 0.24, r: 6, accent: false },
          { x: w * 0.82, y: h * 0.22, r: 5.5, accent: false },
          { x: cx, y: cy, r: 11, accent: true },
          { x: w * 0.4, y: h * 0.6, r: 5.5, accent: false },
          { x: w * 0.84, y: h * 0.56, r: 6, accent: false },
        ];
        for (let k = 0; k < 3; k++) {
          const rr = 42 + k * 40 + Math.sin(time * 0.9 + k) * 3;
          ctx.beginPath();
          ctx.arc(cx, cy, rr, 0, Math.PI * 2);
          ctx.strokeStyle = k === 0 ? 'rgba(232, 93, 42, 0.32)' : `rgba(232, 230, 225, ${0.14 - k * 0.04})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        nodes.forEach((n, idx) => {
          if (idx === 2) return;
          const midX = (n.x + cx) * 0.5;
          const midY = (n.y + cy) * 0.5 + (idx % 2 === 0 ? -20 : 20);
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.quadraticCurveTo(midX, midY, cx, cy);
          ctx.strokeStyle = 'rgba(232, 230, 225, 0.22)';
          ctx.lineWidth = 1.25;
          ctx.stroke();

          const u = (time * 0.42 + idx * 0.27) % 1;
          const bx = (1 - u) * (1 - u) * n.x + 2 * (1 - u) * u * midX + u * u * cx;
          const by = (1 - u) * (1 - u) * n.y + 2 * (1 - u) * u * midY + u * u * cy;
          ctx.beginPath();
          ctx.arc(bx, by, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#E85D2A';
          ctx.fill();
        });
        nodes.forEach((n) => {
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fillStyle = n.accent ? '#E85D2A' : '#E8E6E1';
          ctx.fill();
          ctx.strokeStyle = '#0C0C0F';
          ctx.lineWidth = 2;
          ctx.stroke();
        });
      } else if (variant === 'mech') {
        // 精密行星齿圈雷达 + 铜橙扫描扇区 + 指针锁定坐标线
        const cx = w * 0.66;
        const cy = h * 0.38;
        const maxR = Math.min(w, h) * 0.44;
        const sweep = ptr.active ? Math.atan2(py - cy, px - cx) - 0.34 : time * 0.65;
        const sector = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR * 1.12);
        sector.addColorStop(0, 'rgba(232, 93, 42, 0.28)');
        sector.addColorStop(1, 'rgba(232, 93, 42, 0)');
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, maxR * 1.12, sweep, sweep + 0.68);
        ctx.closePath();
        ctx.fillStyle = sector;
        ctx.fill();

        [maxR, maxR * 0.74, maxR * 0.46, maxR * 0.22].forEach((r, idx) => {
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.strokeStyle = idx === 1 ? 'rgba(232, 93, 42, 0.55)' : 'rgba(232, 230, 225, 0.22)';
          ctx.lineWidth = idx === 0 ? 1.6 : 1;
          ctx.stroke();
        });
        for (let i = 0; i < 36; i++) {
          const a = (i / 36) * Math.PI * 2 + time * 0.12;
          const r1 = maxR * 0.96;
          const r2 = maxR * (i % 3 === 0 ? 1.07 : 1.02);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
          ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
          ctx.strokeStyle = i % 3 === 0 ? '#E85D2A' : 'rgba(232, 230, 225, 0.26)';
          ctx.lineWidth = i % 3 === 0 ? 1.6 : 0.9;
          ctx.stroke();
        }
        if (ptr.active) {
          ctx.strokeStyle = 'rgba(232, 93, 42, 0.78)';
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.arc(px, py, 5, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (variant === 'python') {
        // 机器视觉实时 CV 目标检测锁定框架 ([OBJ_LOCK 99.4%])
        const cx = w * 0.5;
        const cy = h * 0.5;
        const baseR = Math.min(w, h) * 0.36;
        [1, 0.72, 0.44].forEach((m, idx) => {
          ctx.beginPath();
          ctx.arc(cx, cy, baseR * m, 0, Math.PI * 2);
          ctx.strokeStyle = idx === 1 ? 'rgba(232, 93, 42, 0.42)' : 'rgba(232, 230, 225, 0.2)';
          ctx.lineWidth = 1.1;
          ctx.stroke();
        });

        const tx = ptr.active ? px : cx + Math.cos(time * 0.85) * baseR * 0.45;
        const ty = ptr.active ? py : cy + Math.sin(time * 1.05) * baseR * 0.32;
        const boxW = ptr.active ? 52 : 42;
        const b = 10;

        // 4 处 OpenCV 角框 [ ]
        ctx.strokeStyle = '#E85D2A';
        ctx.lineWidth = 1.8;
        const left = tx - boxW * 0.5;
        const right = tx + boxW * 0.5;
        const top = ty - boxW * 0.5;
        const bot = ty + boxW * 0.5;
        ctx.beginPath();
        ctx.moveTo(left, top + b);
        ctx.lineTo(left, top);
        ctx.lineTo(left + b, top);
        ctx.moveTo(right - b, top);
        ctx.lineTo(right, top);
        ctx.lineTo(right, top + b);
        ctx.moveTo(right, bot - b);
        ctx.lineTo(right, bot);
        ctx.lineTo(right - b, bot);
        ctx.moveTo(left + b, bot);
        ctx.lineTo(left, bot);
        ctx.lineTo(left, bot - b);
        ctx.stroke();

        // 中心连接特征线
        ctx.strokeStyle = 'rgba(232, 230, 225, 0.38)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        ctx.fillStyle = '#E85D2A';
        ctx.font = '600 9px "JetBrains Mono", monospace';
        const label = ptr.active ? `[OBJ_LOCK 99.4%] ${Math.round(tx)},${Math.round(ty)}` : '[CV_SCAN 99.1%]';
        ctx.fillText(label, Math.max(8, Math.min(w - 138, left)), Math.max(14, top - 6));
      } else if (variant === 'llm') {
        // 大模型谐波共振波形（钛银包络 + 唯一信号铜橙基频）
        const ampScale = ptr.active ? 0.8 + ptr.y * 0.5 : 1;
        for (let band = 0; band < 7; band++) {
          ctx.beginPath();
          for (let x = 0; x <= w; x += 8) {
            const nx = x / w;
            const amp = h * (0.14 + band * 0.015) * ampScale;
            const y =
              h * 0.52 +
              Math.sin(nx * 5.2 + time * 0.8 + band * 0.55) * amp * 0.55 +
              Math.cos(nx * 2.8 - time * 0.45 + band * 0.3) * amp * 0.35;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = band === 3 ? '#E85D2A' : `rgba(232, 230, 225, ${0.12 + band * 0.04})`;
          ctx.lineWidth = band === 3 ? 2 : 1;
          ctx.stroke();
        }
      } else {
        // 自动化继电器逻辑阵列（钛银单元 + 铜橙激活触发态）
        const cols = 10;
        const rows = 5;
        const cw = (w - 48) / cols;
        const ch = (h - 32) / rows;
        const hoverIdx = ptr.active
          ? Math.max(0, Math.min(rows - 1, Math.floor((py - 16) / ch))) * cols +
            Math.max(0, Math.min(cols - 1, Math.floor((px - 24) / cw)))
          : -1;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            const phase = Math.floor(time * 2.1 + r * 0.7 + c * 0.45) % 9 === 0;
            const active = phase || idx === hoverIdx;
            const x = 24 + c * cw + 3;
            const y = 16 + r * ch + 3;
            const rw = Math.max(6, cw - 6);
            const rh = Math.max(6, ch - 6);
            ctx.fillStyle = active ? 'rgba(232, 93, 42, 0.82)' : 'rgba(232, 230, 225, 0.06)';
            ctx.strokeStyle = active ? '#E85D2A' : 'rgba(232, 230, 225, 0.14)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(x, y, rw, rh, 3);
            ctx.fill();
            ctx.stroke();
          }
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        onScreen = entries[entries.length - 1].isIntersecting;
      },
      { threshold: 0.05 },
    );
    observer.observe(canvas);

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) * 0.001);
      last = now;
      if (onScreen && !reduced) {
        t += dt;
        drawFrame(t);
      } else if (reduced) {
        drawFrame(1.6);
      }
      raf = requestAnimationFrame(loop);
    };
    drawFrame(t);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      observer.disconnect();
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block h-full w-full ${className}`}
    />
  );
}
