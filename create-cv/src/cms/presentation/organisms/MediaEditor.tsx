// Ajustes de cómo se muestra un medio: encuadre (imágenes y vídeos) y, en vídeos,
// sonido, reproducción y recorte. Borrador hasta «Aplicar»; después, como todo el panel, Guardar.
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { Crop, Maximize, RotateCcw, Scissors, SlidersHorizontal, X } from "lucide-react";
import { FramedMedia } from "../../../shared/presentation/ui/FramedMedia";
import {
  DEFAULT_FRAME,
  MAX_ZOOM,
  isDefaultFrame,
  readFrame,
} from "../../../shared/presentation/ui/frame";
import {
  DEFAULT_VIDEO,
  formatTime,
  isDefaultVideo,
  isVideoSrc,
  readVideo,
  videoPoster,
  type MediaFrame,
  type MediaItem,
  type VideoOptions,
} from "../../../shared/application/media";
import { libraryApi } from "../../infrastructure/libraryApi";
import { useBodyScrollLock } from "../../../shared/presentation/hooks/scroll";
import { useModalFocus } from "../../../shared/presentation/hooks/focus";
import { CheckField } from "../molecules/CheckField";
import { Slider } from "../molecules/Slider";
import { ScrollArea } from "../../../shared/presentation/ui/ScrollArea";

const round = (n: number) => Math.round(n * 10) / 10;
const clamp01 = (n: number) => Math.min(100, Math.max(0, n));

const FITS: { id: MediaFrame["fit"]; label: string; icon: typeof Crop }[] = [
  { id: "cover", label: "Recortar para llenar", icon: Crop },
  { id: "contain", label: "Completa", icon: Maximize },
];

/** Opciones de reproducción; en un fondo (hero) no hay controles: la capa no recibe clics */
const PLAYBACK: { key: Exclude<keyof VideoOptions, "start" | "end">; label: string; hint: string }[] = [
  { key: "muted", label: "Sin sonido", hint: "Quita el audio del vídeo en la web." },
  { key: "autoplay", label: "Reproducir solo", hint: "Empieza al verse en pantalla." },
  { key: "loop", label: "En bucle", hint: "Al terminar vuelve al inicio del recorte." },
  { key: "controls", label: "Mostrar controles", hint: "Play, volumen y barra de tiempo. Sin ellos no se puede pausar." },
];

const btnCls =
  "inline-flex min-h-8 items-center justify-center gap-1.5 rounded border border-white/10 bg-white/5 px-2 text-[11px] text-gray-200 hover:border-cyan-400/50 hover:text-cyan-200 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400";

/** Resultado del editor; `null` = por defecto (no se guarda) */
export interface MediaEditorResult {
  frame: MediaFrame | null;
  video: VideoOptions | null;
}

/** `background`: fondo decorativo (hero): sin la opción de controles. `media` null = cerrado. */
export function MediaEditor({
  media,
  onApply,
  onClose,
  background = false,
}: {
  media: MediaItem | null;
  onApply: (result: MediaEditorResult) => void;
  onClose: () => void;
  background?: boolean;
}) {
  const isOpen = Boolean(media);
  const isVideo = isVideoSrc(media?.src);
  const [frame, setFrame] = useState<MediaFrame>(DEFAULT_FRAME);
  const [video, setVideo] = useState<VideoOptions>(DEFAULT_VIDEO);
  /** Tamaño del original */
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const fullVideoRef = useRef<HTMLVideoElement>(null);
  const drag = useRef<{ x: number; y: number; start: MediaFrame } | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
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

  const set = (patch: Partial<MediaFrame>) => setFrame((prev) => ({ ...prev, ...patch }));
  const setV = (patch: Partial<VideoOptions>) => setVideo((prev) => ({ ...prev, ...patch }));
  const cover = frame.fit === "cover";
  const end = video.end ?? duration ?? 0;

  // Arrastrar en la vista previa: el desplazamiento en px se traduce al % de
  // object-position según cuánto sobra del original fuera del marco en cada eje
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!cover || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, start: frame };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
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
  const pickFocus = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    set({
      fit: "cover",
      x: round(clamp01(((e.clientX - r.left) / r.width) * 100)),
      y: round(clamp01(((e.clientY - r.top) / r.height) * 100)),
    });
  };

  /** Recorte: el inicio nunca pasa del fin; un fin igual a la duración = sin recorte final */
  const setStart = (value: number) => {
    const start = round(Math.max(0, Math.min(value, end - 0.1)));
    setV({ start });
    if (fullVideoRef.current) fullVideoRef.current.currentTime = start;
  };
  const setEnd = (value: number) => {
    const next = round(Math.max(value, video.start + 0.1));
    setV({ end: duration && next >= duration - 0.05 ? null : next });
    if (fullVideoRef.current) fullVideoRef.current.currentTime = next;
  };
  const currentTime = () => fullVideoRef.current?.currentTime ?? 0;

  const effectiveVideo = background ? { ...video, controls: false } : video;
  const playback = background ? PLAYBACK.filter(({ key }) => key !== "controls") : PLAYBACK;

  const isDefault = isDefaultFrame(frame) && (!isVideo || isDefaultVideo(effectiveVideo));

  const apply = () => {
    // La imagen de carga debe ser el fotograma por el que empieza el recorte
    if (videoPoster(media.src) && video.start !== readVideo(media).start) {
      libraryApi.savePoster(media.src, video.start).catch((err) => console.warn("[biblioteca]", err));
    }
    onApply({
      frame: isDefaultFrame(frame) ? null : frame,
      video: isVideo && !isDefaultVideo(effectiveVideo) ? effectiveVideo : null,
    });
  };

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

        <ScrollArea
          outerClassName="flex-1 pr-(--sb-edge)"
          className="grid gap-5 p-4 pr-2 md:grid-cols-[minmax(0,1fr)_16rem]"
        >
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

            {isVideo ? (
              <fieldset className="space-y-2 border-t border-white/10 pt-3">
                <legend className="mb-1 text-xs font-semibold text-gray-200">Reproducción</legend>
                {playback.map(({ key, label, hint }) => (
                  <CheckField
                    key={key}
                    label={label}
                    hint={hint}
                    checked={video[key]}
                    onChange={(v) => setV({ [key]: v })}
                  />
                ))}
                {!video.muted && video.autoplay ? (
                  <p className="text-[11px] text-amber-300/80">
                    Los navegadores no dejan sonar un vídeo sin que el visitante interactúe:
                    empezará en silencio
                    {effectiveVideo.controls
                      ? " y podrá activar el sonido con los controles"
                      : " y el sonido se activará con su primer clic o tecla"}
                    .
                  </p>
                ) : null}
                {!video.autoplay && !effectiveVideo.controls ? (
                  <p className="text-[11px] text-amber-300/80">
                    Sin «Reproducir solo» ni controles, el vídeo se queda quieto en su primer fotograma.
                  </p>
                ) : null}
                {background ? (
                  <p className="text-[11px] text-gray-500">
                    Como fondo no lleva controles: queda detrás del contenido y no recibe clics.
                  </p>
                ) : null}
              </fieldset>
            ) : null}
          </div>
        </ScrollArea>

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
