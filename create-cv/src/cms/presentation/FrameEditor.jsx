// Editor de encuadre: qué parte de la imagen se ve en el marco 16:9 de las galerías.
// Los cambios son un borrador hasta «Aplicar»; después, como todo el panel, hay que Guardar.
import { useEffect, useRef, useState } from "react";
import { Crop, Maximize, RotateCcw, X } from "lucide-react";
import {
  DEFAULT_FRAME,
  FramedImage,
  MAX_ZOOM,
  isDefaultFrame,
  readFrame,
} from "../../shared/presentation/ui/FramedImage";
import { useBodyScrollLock } from "../../shared/presentation/hooks/scroll";
import { useModalFocus } from "../../shared/presentation/hooks/focus";

const round = (n) => Math.round(n * 10) / 10;
const clamp01 = (n) => Math.min(100, Math.max(0, n));

const FITS = [
  { id: "cover", label: "Recortar para llenar", icon: Crop },
  { id: "contain", label: "Imagen completa", icon: Maximize },
];

function Slider({ label, value, min, max, step, onChange, disabled, format = (v) => `${Math.round(v)} %` }) {
  return (
    <label className={`block space-y-1 ${disabled ? "opacity-40" : ""}`}>
      <span className="flex justify-between text-xs text-gray-400">
        {label}
        <span className="tabular-nums text-gray-300">{format(value)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-cyan-400"
      />
    </label>
  );
}

export function FrameEditor({ image, onApply, onClose }) {
  const isOpen = Boolean(image);
  const [frame, setFrame] = useState(DEFAULT_FRAME);
  const [natural, setNatural] = useState(null); // { w, h } de la imagen original
  const previewRef = useRef(null);
  const drag = useRef(null);
  const dialogRef = useRef(null);
  useBodyScrollLock(isOpen);
  useModalFocus(dialogRef, isOpen, onClose);

  useEffect(() => {
    if (!image) return;
    setFrame(readFrame(image));
    setNatural(null);
  }, [image]);

  if (!image) return null;

  const set = (patch) => setFrame((prev) => ({ ...prev, ...patch }));
  const cover = frame.fit === "cover";

  // Arrastrar en la vista previa: el desplazamiento en px se traduce al % de
  // object-position según cuánto sobra de imagen fuera del marco en cada eje
  const onPointerDown = (e) => {
    if (!cover || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, start: frame };
  };
  const onPointerMove = (e) => {
    if (!drag.current || !previewRef.current) return;
    const { width: fw, height: fh } = previewRef.current.getBoundingClientRect();
    const { start } = drag.current;
    const nw = natural?.w || fw;
    const nh = natural?.h || fh;
    const scale = Math.max(fw / nw, fh / nh);
    const overflowX = Math.max(nw * scale - fw, fw * (start.zoom - 1), 1);
    const overflowY = Math.max(nh * scale - fh, fh * (start.zoom - 1), 1);
    set({
      x: round(clamp01(start.x - ((e.clientX - drag.current.x) / overflowX) * 100)),
      y: round(clamp01(start.y - ((e.clientY - drag.current.y) / overflowY) * 100)),
    });
  };
  const endDrag = () => {
    drag.current = null;
  };

  // Clic en la imagen completa: ese punto pasa a ser el que se ve
  const pickFocus = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    set({
      fit: "cover",
      x: round(clamp01(((e.clientX - r.left) / r.width) * 100)),
      y: round(clamp01(((e.clientY - r.top) / r.height) * 100)),
    });
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Ajustar encuadre"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-white/10 bg-zinc-950 shadow-2xl">
        <header className="flex items-center justify-between gap-3 border-b border-white/10 bg-zinc-900/90 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <Crop aria-hidden="true" className="size-5 shrink-0 text-cyan-400" />
            <h3 className="text-sm font-bold tracking-tight">Ajustar encuadre</h3>
            <span className="truncate font-mono text-[11px] text-gray-500">{image.src}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="grid h-9 w-9 place-items-center rounded text-gray-300 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </header>

        <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto p-4 md:grid-cols-[minmax(0,1fr)_16rem]">
          <div className="space-y-2">
            <p className="text-xs text-gray-400">
              Vista en la web (16:9){cover ? " · arrastra para mover la imagen" : ""}
            </p>
            <div
              ref={previewRef}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              className={`relative aspect-video touch-none select-none overflow-hidden rounded-lg border border-white/10 bg-black ${
                cover ? "cursor-grab active:cursor-grabbing" : ""
              }`}
            >
              <FramedImage image={image} frame={frame} alt="" loading="eager" draggable={false} />
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <p className="text-xs text-gray-400">Imagen completa · haz clic en lo que debe verse</p>
              <button
                type="button"
                onClick={pickFocus}
                aria-label="Elegir el punto de la imagen que se ve en el marco"
                className="relative block w-full overflow-hidden rounded-lg border border-white/10 bg-[repeating-conic-gradient(#1f1f23_0_25%,#16161a_0_50%)] bg-[length:14px_14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <img
                  src={image.src}
                  alt=""
                  draggable={false}
                  onLoad={(e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
                  className="mx-auto block max-h-56 w-auto"
                />
                {cover ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_2px_rgba(0,0,0,0.6)]"
                    style={{ left: `${frame.x}%`, top: `${frame.y}%` }}
                  />
                ) : null}
              </button>
              {natural ? (
                <p className="text-[11px] text-gray-500">
                  {natural.w} × {natural.h} px ·{" "}
                  {natural.h > natural.w ? "vertical" : natural.w / natural.h > 1.7 ? "panorámica" : "horizontal"}
                </p>
              ) : null}
            </div>

            <div role="group" aria-label="Modo" className="grid grid-cols-2 gap-1 rounded-lg border border-white/10 bg-black/30 p-0.5">
              {FITS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={frame.fit === id}
                  onClick={() => set({ fit: id })}
                  className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-md px-2 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                    frame.fit === id ? "bg-cyan-500/20 text-cyan-200" : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon aria-hidden="true" className="size-3.5" />
                  {label}
                </button>
              ))}
            </div>

            <Slider label="Horizontal" value={frame.x} min={0} max={100} step={1} disabled={!cover} onChange={(x) => set({ x })} />
            <Slider label="Vertical" value={frame.y} min={0} max={100} step={1} disabled={!cover} onChange={(y) => set({ y })} />
            <Slider
              label="Zoom"
              value={frame.zoom}
              min={1}
              max={MAX_ZOOM}
              step={0.05}
              disabled={!cover}
              onChange={(zoom) => set({ zoom })}
              format={(v) => `${v.toFixed(2)}×`}
            />
            {!cover ? (
              <p className="text-[11px] text-gray-500">
                Se ve entera, sin recortes; el espacio sobrante se rellena con la misma imagen difuminada.
              </p>
            ) : null}
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-4 py-3">
          <button
            type="button"
            onClick={() => setFrame(DEFAULT_FRAME)}
            disabled={isDefaultFrame(frame)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded px-3 py-2 text-xs text-gray-300 hover:bg-white/10 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Restablecer
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-9 rounded bg-white/5 px-3 py-2 text-xs text-gray-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => onApply(isDefaultFrame(frame) ? null : frame)}
              className="min-h-9 rounded bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
            >
              Aplicar
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
