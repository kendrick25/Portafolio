// Visor a pantalla completa (mismo diseño que MICRO-APP): contador y cierre arriba, flechas a los
// lados, pie y puntos abajo. Se cierra con Esc, con la X o pulsando el fondo.
import { useCallback, useEffect, useRef, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, ImageOff, Loader2, X } from "lucide-react";
import { useBodyScrollLock } from "../hooks/scroll";
import { useModalFocus } from "../hooks/focus";
import { isVideoSrc, readVideo, videoPoster, type MediaItem } from "../../application/media";
import { SegmentVideo } from "./FramedMedia";
import { MediaCounter } from "./MediaControls";
import { useCrossfadeStack, useShowWhenReady } from "./crossfade";

/** Medio del visor; `caption` (p. ej. el título del certificado) sustituye al alt */
export type GalleryItem = MediaItem & { caption?: string };

const FADE_MS = 300;
const layerId = (item: GalleryItem, i: number) => `${item.src}-${i}`;

const roundBtn =
  "grid size-11 place-items-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-md transition-colors duration-150 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

const Layer = ({
  item,
  label,
  active,
  shown,
  broken,
  onShow,
  onFinished,
  onBroken,
}: {
  item: GalleryItem;
  label: string;
  active: boolean;
  shown: boolean;
  broken: boolean;
  onShow: () => void;
  onFinished?: () => void;
  onBroken: () => void;
}) => {
  const { ready, markReady } = useShowWhenReady(active, onShow);
  const fail = () => {
    onBroken();
    markReady();
  };
  const mediaClass = "pointer-events-auto max-h-full max-w-full rounded-lg object-contain";

  return (
    <div
      aria-hidden={!active}
      className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
        shown ? "z-10 opacity-100" : "opacity-0"
      }`}
    >
      {broken ? (
        <div role="img" aria-label={`${label}: archivo no disponible`} className="text-white/50">
          <ImageOff aria-hidden="true" className="size-12" />
        </div>
      ) : isVideoSrc(item.src) ? (
        <SegmentVideo
          src={item.src}
          poster={videoPoster(item.src)}
          // Se abrió para verlo: siempre con controles y en marcha
          video={{ ...readVideo(item), autoplay: true }}
          label={label}
          controls
          playing={active}
          onReady={markReady}
          onFinished={active ? onFinished : undefined}
          onError={fail}
          className={`${mediaClass} bg-black`}
        />
      ) : (
        <img
          src={item.src}
          alt={label}
          onLoad={markReady}
          onError={fail}
          className={`${mediaClass} select-none`}
        />
      )}
      {active && !ready ? (
        // Solo si tarda: en un cambio normal no llega a verse
        <Loader2
          role="status"
          aria-label="Cargando"
          className="absolute size-8 animate-spin text-white/80 transition-opacity delay-500 duration-300 starting:opacity-0"
        />
      ) : null}
    </div>
  );
};

export const Lightbox = ({
  items,
  index,
  onIndexChange,
  onClose,
  label,
  isBroken,
  markBroken,
}: {
  items: GalleryItem[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  label: string;
  isBroken: (item: MediaItem | undefined) => boolean;
  markBroken: (src: string) => void;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const count = items.length;
  const current = items[index]!;
  const ids = items.map(layerId);
  const { stack, show } = useCrossfadeStack(ids[index]!, ids, FADE_MS);

  const go = useCallback(
    (delta: number) => onIndexChange((index + delta + count) % count),
    [index, count, onIndexChange]
  );

  useBodyScrollLock(true);
  useModalFocus(ref, true, onClose);

  /* Flechas del teclado (ESC lo gestiona useModalFocus) */
  useEffect(() => {
    if (count < 2) return;
    const onKey = (e: KeyboardEvent) => {
      // Con el foco en un vídeo, las flechas avanzan/retroceden el vídeo
      if (e.target instanceof HTMLMediaElement) return;
      if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count, go]);

  const closeOnBackdrop = (e: MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };
  // No el alt: en muchas imágenes es solo el nombre del archivo («imagen»)
  const caption = current.caption ?? label;

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={`${caption}: pantalla completa`}
      onClick={closeOnBackdrop}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/95 backdrop-blur-md"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between p-4 sm:p-6">
        {count > 1 ? <MediaCounter index={index} total={count} /> : <span />}
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar pantalla completa"
          title="Cerrar (Esc)"
          className={`pointer-events-auto ${roundBtn}`}
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>

      {count > 1 ? (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Anterior"
            title="Anterior (←)"
            className={`absolute top-1/2 left-3 z-20 -translate-y-1/2 sm:left-6 ${roundBtn}`}
          >
            <ChevronLeft aria-hidden="true" className="size-6" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Siguiente"
            title="Siguiente (→)"
            className={`absolute top-1/2 right-3 z-20 -translate-y-1/2 sm:right-6 ${roundBtn}`}
          >
            <ChevronRight aria-hidden="true" className="size-6" />
          </button>
        </>
      ) : null}

      {/* El archivo anterior se queda hasta que el nuevo está cargado */}
      <div className="relative h-[78dvh] w-[92vw]" onClick={closeOnBackdrop}>
        {items.map((item, i) => {
          const id = ids[i]!;
          return i === index || stack.includes(id) ? (
            <Layer
              key={id}
              item={item}
              label={item.alt ?? item.caption ?? `${label} ${i + 1}`}
              active={i === index}
              shown={stack.at(-1) === id}
              broken={isBroken(item)}
              onShow={() => show(id)}
              onFinished={count > 1 ? () => go(1) : undefined}
              onBroken={() => markBroken(item.src)}
            />
          ) : null;
        })}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex flex-col items-center gap-2 px-4 sm:bottom-5">
        <p className="max-w-2xl truncate rounded-full bg-black/70 px-4 py-1.5 text-center text-xs font-medium text-white/90 max-sm:max-w-full">
          {caption}
        </p>
        {count > 1 ? (
          <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center rounded-full border border-white/15 bg-black/70 px-2 backdrop-blur-md">
            {items.map((item, i) => (
              <button
                key={ids[i]}
                type="button"
                onClick={() => onIndexChange(i)}
                aria-label={`Ir a ${item.caption ?? `archivo ${i + 1}`}`}
                title={item.caption}
                aria-current={i === index ? "true" : undefined}
                className="group/dot grid h-7 min-w-6 place-items-center px-1 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
              >
                <span
                  className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ${
                    i === index ? "w-6 bg-white" : "w-1.5 bg-white/40 group-hover/dot:bg-white/75"
                  }`}
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>,
    document.body
  );
};
