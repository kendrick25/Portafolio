// Controles sobre imágenes y vídeos, con el mismo reparto que MICRO-APP: contador arriba a la
// izquierda; ventana flotante y pantalla completa arriba a la derecha; cápsula del carrusel abajo.
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Pause, PictureInPicture2, Play } from "lucide-react";

const GLASS = "border border-white/20 bg-black/65 text-white shadow-md backdrop-blur-md";
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/** En táctil el botón mide 32 px, para no tapar la imagen, pero responde en 44 px */
const TOUCH_AREA = "relative pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5 pointer-coarse:after:content-['']";

const pad2 = (n: number) => String(n).padStart(2, "0");

/** Contador `01 / 07` */
export const MediaCounter = ({ index, total }: { index: number; total: number }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums select-none ${GLASS}`}
  >
    <span className="sr-only">Archivo </span>
    {pad2(index + 1)}
    <span className="opacity-50">/</span>
    <span className="opacity-75">{pad2(total)}</span>
  </span>
);

const RoundButton = ({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className={`grid size-8 place-items-center rounded-full transition-colors duration-150 hover:bg-black/90 ${TOUCH_AREA} ${GLASS} ${FOCUS}`}
  >
    {children}
  </button>
);

export const MediaExpandButton = ({ onClick }: { onClick: () => void }) => (
  <RoundButton label="Ver en pantalla completa" onClick={onClick}>
    <Maximize2 aria-hidden="true" className="size-3.5" />
  </RoundButton>
);

/** Abre o cierra el vídeo en ventana flotante. No se muestra si el navegador no lo permite */
export const MediaPipButton = ({ videoRef }: { videoRef: RefObject<HTMLVideoElement | null> }) => {
  if (!document.pictureInPictureEnabled) return null;

  const toggle = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (document.pictureInPictureElement === video) {
      await document.exitPictureInPicture().catch(() => {});
      return;
    }
    // El atributo solo oculta el botón propio del navegador: se retira mientras dura la ventana
    const hideNative = video.disablePictureInPicture;
    const restore = () => {
      video.disablePictureInPicture = hideNative;
    };
    video.disablePictureInPicture = false;
    video.addEventListener("leavepictureinpicture", restore, { once: true });
    try {
      await video.requestPictureInPicture();
    } catch {
      // Vídeo aún sin cargar o permiso denegado: se queda en la página
      video.removeEventListener("leavepictureinpicture", restore);
      restore();
    }
  };

  return (
    <RoundButton label="Ver en ventana flotante" onClick={() => void toggle()}>
      <PictureInPicture2 aria-hidden="true" className="size-3.5" />
    </RoundButton>
  );
};

/** Indicador central: pausa fija mientras está parado y destello de play al reanudar */
export const PlaybackBadge = ({ paused, idle }: { paused: boolean; idle: boolean }) => {
  const [flash, setFlash] = useState(false);
  const wasPaused = useRef(paused);

  useEffect(() => {
    const resumed = wasPaused.current && !paused;
    wasPaused.current = paused;
    if (!resumed) return;
    setFlash(true);
    const timer = setTimeout(() => setFlash(false), 800);
    return () => {
      clearTimeout(timer);
      setFlash(false);
    };
  }, [paused]);

  if (!paused && !flash) return null;
  const Icon = paused && !idle ? Pause : Play;
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute top-1/2 left-1/2 z-10 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ${GLASS}`}
    >
      <Icon className={`size-5 fill-current ${Icon === Play ? "translate-x-0.5" : ""}`} />
    </span>
  );
};

/** Cápsula del carrusel: flechas y barra de progreso (pulsar la barra adelanta o retrocede) */
export const CarouselBar = ({
  progress,
  onPrev,
  onNext,
  onSeek,
}: {
  /** 0…1 */
  progress: number;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (ratio: number) => void;
}) => {
  const arrow = `grid size-6 shrink-0 place-items-center rounded-full transition-colors duration-150 hover:bg-white/20 pointer-coarse:size-8 ${TOUCH_AREA} ${FOCUS}`;
  return (
    <div
      role="group"
      aria-label="Controles del carrusel"
      className={`inline-flex items-center gap-2 rounded-full px-2 py-1 pointer-coarse:px-1 pointer-coarse:py-0 ${GLASS}`}
    >
      <button type="button" onClick={onPrev} aria-label="Anterior" title="Anterior" className={arrow}>
        <ChevronLeft aria-hidden="true" className="size-3.5 pointer-coarse:size-4" />
      </button>
      {/* Solo ratón/táctil: con teclado se usan las flechas */}
      <div
        aria-hidden="true"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          onSeek(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
        }}
        className="w-16 cursor-pointer py-2 sm:w-24"
      >
        <div className="h-1.5 overflow-hidden rounded-full bg-white/25">
          <div
            className="h-full origin-left rounded-full bg-white"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      </div>
      <button type="button" onClick={onNext} aria-label="Siguiente" title="Siguiente" className={arrow}>
        <ChevronRight aria-hidden="true" className="size-3.5 pointer-coarse:size-4" />
      </button>
    </div>
  );
};
