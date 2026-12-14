// Ajustes de cómo se muestra un medio: encuadre (imágenes y vídeos) y, en vídeos,
// sonido, reproducción y recorte. Borrador hasta «Aplicar»; después, como todo el panel, Guardar.
import { useEffect, useRef, useState } from "react";
import { Crop, Maximize, RotateCcw, Scissors, SlidersHorizontal, X } from "lucide-react";
import {
  DEFAULT_FRAME,
  FramedMedia,
  MAX_ZOOM,
  isDefaultFrame,
  readFrame,
} from "../../shared/presentation/ui/FramedMedia";
import {
  DEFAULT_VIDEO,
  formatTime,
  isDefaultVideo,
  isVideoSrc,
  readVideo,
} from "../../shared/application/media";
import { useBodyScrollLock } from "../../shared/presentation/hooks/scroll";
import { useModalFocus } from "../../shared/presentation/hooks/focus";

const round = (n) => Math.round(n * 10) / 10;
const clamp01 = (n) => Math.min(100, Math.max(0, n));

const FITS = [
  { id: "cover", label: "Recortar para llenar", icon: Crop },
  { id: "contain", label: "Completa", icon: Maximize },
];

/** Opciones de reproducción (no aplican a fondos: siempre silenciados, solos y en bucle) */
const PLAYBACK = [
  { key: "muted", label: "Sin sonido", hint: "Quita el audio del vídeo en la web." },
  { key: "autoplay", label: "Reproducir solo", hint: "Empieza al verse en pantalla." },
  { key: "loop", label: "En bucle", hint: "Al terminar vuelve al inicio del recorte." },
  { key: "controls", label: "Mostrar controles", hint: "Barra del navegador: play, volumen y tiempo. Sin ella hay un botón discreto de play/pausa." },
];

const btnCls =
  "inline-flex min-h-8 items-center justify-center gap-1.5 rounded border border-white/10 bg-white/5 px-2 text-[11px] text-gray-200 hover:border-cyan-400/50 hover:text-cyan-200 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400";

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

/**
 * @param {{ media: { src: string, frame?: object, video?: object } | null,
 *   onApply: (opts: { frame: object | null, video: object | null }) => void,
 *   onClose: () => void, background?: boolean }} props
 *   `background`: fondo decorativo (hero): solo encuadre y recorte
 */
export function MediaEditor({ media, onApply, onClose, background = false }) {
  const isOpen = Boolean(media);
  const isVideo = isVideoSrc(media?.src);
  const [frame, setFrame] = useState(DEFAULT_FRAME);
  const [video, setVideo] = useState(DEFAULT_VIDEO);
  const [natural, setNatural] = useState(null); // { w, h } del original
  const [duration, setDuration] = useState(null);
  const previewRef = useRef(null);
  const fullVideoRef = useRef(null);
  const drag = useRef(null);
  const dialogRef = useRef(null);
  useBodyScrollLock(isOpen);
  useModalFocus(dialogRef, isOpen, onClose);

  useEffect(() => {
    if (!media) return;
    setFrame(readFrame(media));
    setVideo(readVideo(media));
    setNatural(null);
    setDuration(null);
  }, [media]);

  if (!media) return null;

  const set = (patch) => setFrame((prev) => ({ ...prev, ...patch }));
  const setV = (patch) => setVideo((prev) => ({ ...prev, ...patch }));
  const cover = frame.fit === "cover";
  const end = video.end ?? duration ?? 0;

  // Arrastrar en la vista previa: el desplazamiento en px se traduce al % de
  // object-position según cuánto sobra del original fuera del marco en cada eje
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

  /** Recorte: el inicio nunca pasa del fin; un fin igual a la duración = sin recorte final */
  const setStart = (value) => {
    const start = round(Math.max(0, Math.min(value, end - 0.1)));
    setV({ start });
    if (fullVideoRef.current) fullVideoRef.current.currentTime = start;
  };
  const setEnd = (value) => {
    const next = round(Math.max(value, video.start + 0.1));
    setV({ end: duration && next >= duration - 0.05 ? null : next });
    if (fullVideoRef.current) fullVideoRef.current.currentTime = next;
  };
  const currentTime = () => fullVideoRef.current?.currentTime ?? 0;

  const effectiveVideo = background
    ? { ...DEFAULT_VIDEO, start: video.start, end: video.end }
    : video;

  const isDefault = isDefaultFrame(frame) && (!isVideo || isDefaultVideo(effectiveVideo));

  const apply = () =>
    onApply({
      frame: isDefaultFrame(frame) ? null : frame,
      video: isVideo && !isDefaultVideo(effectiveVideo) ? effectiveVideo : null,
    });

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={isVideo ? "Ajustar vídeo" : "Ajustar imagen"}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-white/10 bg-zinc-950 shadow-2xl">
        <header className="flex items-center justify-between gap-3 border-b border-white/10 bg-zinc-900/90 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <SlidersHorizontal aria-hidden="true" className="size-5 shrink-0 text-cyan-400" />
            <h3 className="text-sm font-bold tracking-tight">{isVideo ? "Ajustar vídeo" : "Ajustar imagen"}</h3>
            <span className="truncate font-mono text-[11px] text-gray-500">{media.src}</span>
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
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs text-gray-400">
                Vista en la web ({background ? "fondo a pantalla completa, aprox." : "16:9"})
                {cover ? " · arrastra para mover" : ""}
                {isVideo ? " · sin sonido en la vista previa" : ""}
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
                <FramedMedia
                  media={media}
                  frame={frame}
                  // La vista previa siempre se reproduce en silencio y sin controles (se arrastra)
                  video={{ ...effectiveVideo, muted: true, autoplay: true, loop: true, controls: false }}
                  controls={false}
                  playToggle={false}
                  alt=""
                  loading="eager"
                  draggable={false}
                />
              </div>
            </div>

            {isVideo ? (
              <fieldset className="space-y-3 rounded-lg border border-white/10 p-3">
                <legend className="flex items-center gap-1.5 px-1 text-xs font-semibold text-gray-200">
                  <Scissors aria-hidden="true" className="size-3.5 text-cyan-400" />
                  Recortar duración
                </legend>
                <video
                  ref={fullVideoRef}
                  src={media.src}
                  controls
                  muted={false}
                  playsInline
                  preload="metadata"
                  aria-label="Vídeo completo para elegir el inicio y el fin"
                  onLoadedMetadata={(e) => {
                    const el = e.currentTarget;
                    setNatural({ w: el.videoWidth, h: el.videoHeight });
                    const ready = () => {
                      setDuration(round(el.duration));
                      el.currentTime = video.start || 0;
                    };
                    if (Number.isFinite(el.duration)) {
                      ready();
                      return;
                    }
                    // WebM grabados en el navegador no traen la duración: saltar al final la descubre
                    const onChange = () => {
                      if (!Number.isFinite(el.duration)) return;
                      el.removeEventListener("durationchange", onChange);
                      ready();
                    };
                    el.addEventListener("durationchange", onChange);
                    el.currentTime = 1e101;
                  }}
                  className="block max-h-48 w-full rounded bg-black"
                />
                {duration ? (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Slider label="Inicio" value={video.start} min={0} max={duration} step={0.1} onChange={setStart} format={formatTime} />
                        <button type="button" className={btnCls} onClick={() => setStart(currentTime())}>
                          Inicio = momento actual
                        </button>
                      </div>
                      <div className="space-y-1.5">
                        <Slider label="Fin" value={end} min={0} max={duration} step={0.1} onChange={setEnd} format={formatTime} />
                        <button type="button" className={btnCls} onClick={() => setEnd(currentTime())}>
                          Fin = momento actual
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500">
                      <span>
                        Se reproduce {formatTime(video.start)} – {formatTime(end)} ·{" "}
                        <span className="text-gray-300">{formatTime(end - video.start)}</span> de {formatTime(duration)}
                      </span>
                      <button
                        type="button"
                        className={btnCls}
                        disabled={!video.start && video.end == null}
                        onClick={() => setV({ start: 0, end: null })}
                      >
                        Sin recorte
                      </button>
                    </div>
                    <p className="text-[11px] text-gray-500">
                      El archivo no se corta: la web solo reproduce ese tramo. Para que pese menos,
                      recórtalo antes de subirlo.
                    </p>
                  </>
                ) : (
                  <p className="text-[11px] text-gray-500">Cargando duración…</p>
                )}
              </fieldset>
            ) : null}
          </div>

          <div className="space-y-4">
            {!isVideo ? (
              <div className="space-y-1.5">
                <p className="text-xs text-gray-400">Imagen completa · haz clic en lo que debe verse</p>
                <button
                  type="button"
                  onClick={pickFocus}
                  aria-label="Elegir el punto de la imagen que se ve en el marco"
                  className="relative block w-full overflow-hidden rounded-lg border border-white/10 bg-[repeating-conic-gradient(#1f1f23_0_25%,#16161a_0_50%)] bg-[length:14px_14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  <img
                    src={media.src}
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
              </div>
            ) : null}
            {natural ? (
              <p className="text-[11px] text-gray-500">
                {natural.w} × {natural.h} px ·{" "}
                {natural.h > natural.w ? "vertical" : natural.w / natural.h > 1.7 ? "panorámica" : "horizontal"}
              </p>
            ) : null}

            <div role="group" aria-label="Encuadre" className="grid grid-cols-2 gap-1 rounded-lg border border-white/10 bg-black/30 p-0.5">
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
                Se ve entera, sin recortes; el espacio sobrante se rellena con{" "}
                {isVideo ? "negro" : "la misma imagen difuminada"}.
              </p>
            ) : null}

            {isVideo && !background ? (
              <fieldset className="space-y-2 border-t border-white/10 pt-3">
                <legend className="mb-1 text-xs font-semibold text-gray-200">Reproducción</legend>
                {PLAYBACK.map(({ key, label, hint }) => (
                  <label key={key} className="flex cursor-pointer items-start gap-2 text-xs text-gray-300">
                    <input
                      type="checkbox"
                      checked={video[key]}
                      onChange={(e) => setV({ [key]: e.target.checked })}
                      className="mt-0.5 size-3.5 shrink-0 accent-cyan-400"
                    />
                    <span>
                      {label}
                      <span className="block text-[11px] text-gray-500">{hint}</span>
                    </span>
                  </label>
                ))}
                {!video.muted && video.autoplay ? (
                  <p className="text-[11px] text-amber-300/80">
                    Los navegadores no dejan sonar un vídeo sin que el visitante interactúe:
                    empezará en silencio{video.controls ? " y podrá activar el sonido con los controles" : ""}.
                  </p>
                ) : null}
                {!video.autoplay && !video.controls ? (
                  <p className="text-[11px] text-amber-300/80">
                    Sin «Reproducir solo» ni controles, el vídeo espera a que el visitante pulse el botón de play.
                  </p>
                ) : null}
              </fieldset>
            ) : null}
            {isVideo && background ? (
              <p className="border-t border-white/10 pt-3 text-[11px] text-gray-500">
                Como fondo, el vídeo siempre va sin sonido, solo y en bucle.
              </p>
            ) : null}
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-4 py-3">
          <button
            type="button"
            onClick={() => {
              setFrame(DEFAULT_FRAME);
              setVideo(DEFAULT_VIDEO);
            }}
            disabled={isDefault}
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
              onClick={apply}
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
