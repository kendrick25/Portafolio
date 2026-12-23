import { useEffect, useRef, type ReactNode } from "react";

/**
 * Revelado «a tinta»: una capa (imagen o patrón) queda tapada por un <canvas>
 * del color del fondo y el cursor la descubre con manchas de borde irregular
 * que crecen y se cierran solas. Solo anima mientras hay manchas vivas.
 *
 * Sin ratón (táctil): la capa se ve fija y tenue. Con «reducir movimiento» el
 * efecto se mantiene: solo responde al cursor del propio usuario.
 */

const DOT_START = 8; // radio inicial de cada mancha (px)
const DOT_STEP = 12; // distancia entre manchas a lo largo del trazo (px)
const DOT_LIMIT = 160; // máximo de manchas vivas a la vez
const SIZE_JITTER = 0.45; // variación aleatoria del tamaño de cada mancha
const EDGE_SEGMENTS = 32; // vértices del contorno irregular
/** Tras un scroll se espera este tiempo: al girar la rueda la mano mueve un poco el ratón, y eso no es un trazo */
const SCROLL_REST_MS = 200;

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

interface Dot {
  x: number;
  y: number;
  born: number;
  phase: number;
  scale: number;
}

/** Contorno ondulado: tres armónicos con fase aleatoria imitan un borde de tinta */
function traceBlot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, phase: number) {
  ctx.beginPath();
  for (let i = 0; i <= EDGE_SEGMENTS; i++) {
    const a = (i / EDGE_SEGMENTS) * Math.PI * 2;
    const k =
      0.8 +
      0.12 * Math.sin(3 * a + phase) +
      0.07 * Math.sin(5 * a - phase * 1.7) +
      0.04 * Math.sin(11 * a + phase * 0.6);
    const px = x + Math.cos(a) * r * k;
    const py = y + Math.sin(a) * r * k;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/** `children` = capa que se revela (decorativa) */
export function InkReveal({
  maskColor,
  brushSize = 90,
  duration = 560,
  staticOpacity = 0.15,
  className = "",
  children,
}: {
  maskColor: string;
  brushSize?: number;
  duration?: number;
  staticOpacity?: number;
  className?: string;
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const settings = useRef({ maskColor, brushSize, duration });
  settings.current = { maskColor, brushSize, duration };
  const repaintRef = useRef(() => {});

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const layer = layerRef.current;
    const host = root?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !layer || !host || !ctx) return undefined;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const interactive = finePointer.matches;
    // Sin ratón: capa fija y tenue, sin canvas
    canvas.hidden = true;
    // Con ratón, la capa y su máscara solo existen mientras hay trazo: ni la capa puede asomar
    // ni la máscara quedarse un instante con el color del tema anterior
    layer.style.opacity = interactive ? "0" : String(staticOpacity);
    if (!interactive) return undefined;

    const dots: Dot[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let last: { x: number; y: number } | null = null;
    let screen = { x: NaN, y: NaN };
    let scrolledAt = -Infinity;

    const fillMask = () => {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = settings.current.maskColor;
      ctx.fillRect(0, 0, width, height);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = root.clientWidth;
      height = root.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fillMask();
    };

    const draw = () => {
      const now = performance.now();
      const { brushSize: size, duration: life } = settings.current;
      fillMask();
      ctx.globalCompositeOperation = "destination-out";
      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i]!;
        const t = (now - d.born) / life;
        if (t >= 1) {
          dots.splice(i, 1);
          continue;
        }
        // Nace fina junto al cursor y se ensancha mientras se desvanece: trazo fino
        const r = DOT_START + (size * d.scale - DOT_START) * easeOutCubic(t);
        const alpha = 1 - t * t;
        const g = ctx.createRadialGradient(d.x, d.y, r * 0.2, d.x, d.y, r);
        g.addColorStop(0, `rgba(0,0,0,${alpha})`);
        g.addColorStop(0.6, `rgba(0,0,0,${0.9 * alpha})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        traceBlot(ctx, d.x, d.y, r, d.phase);
        ctx.fill();
      }
      if (dots.length) {
        frame = requestAnimationFrame(draw);
        return;
      }
      frame = 0;
      layer.style.opacity = "0";
      canvas.hidden = true;
    };

    const kick = () => {
      if (frame) return;
      canvas.hidden = false;
      layer.style.opacity = "1";
      frame = requestAnimationFrame(draw);
    };

    const addDot = (x: number, y: number) => {
      if (dots.length >= DOT_LIMIT) dots.shift();
      dots.push({
        x,
        y,
        born: performance.now(),
        phase: Math.random() * Math.PI * 2,
        scale: 1 - SIZE_JITTER + Math.random() * SIZE_JITTER,
      });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      // Al hacer scroll la página se mueve bajo un ratón quieto: eso no es un trazo
      if (e.screenX === screen.x && e.screenY === screen.y) return;
      screen = { x: e.screenX, y: e.screenY };
      if (performance.now() - scrolledAt < SCROLL_REST_MS) return;
      const rect = root.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (!last) addDot(x, y);
      else {
        const steps = Math.max(1, Math.ceil(Math.hypot(x - last.x, y - last.y) / DOT_STEP));
        for (let i = 1; i <= steps; i++) {
          addDot(last.x + ((x - last.x) * i) / steps, last.y + ((y - last.y) * i) / steps);
        }
      }
      last = { x, y };
      kick();
    };
    const onLeave = () => {
      last = null;
    };
    // Sin esto, el siguiente trazo uniría dos puntos separados por todo lo desplazado: un destello
    const onScroll = () => {
      scrolledAt = performance.now();
      last = null;
    };

    // Cambio de tema con un trazo a la vista: la máscara cambia de color a la vez que la página
    repaintRef.current = () => {
      if (!frame) return;
      cancelAnimationFrame(frame);
      draw();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      repaintRef.current = () => {};
    };
  }, [staticOpacity]);

  useEffect(() => {
    repaintRef.current();
  }, [maskColor]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* opacity 0 hasta pintar la máscara: evita un destello de la capa al montar */}
      <div ref={layerRef} className="absolute inset-0" style={{ opacity: 0 }}>
        {children}
      </div>
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
    </div>
  );
}
