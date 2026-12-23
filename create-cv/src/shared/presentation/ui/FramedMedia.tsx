// Imagen o vídeo dentro de un marco (galerías 16:9, fondo del hero) con el encuadre
// y la reproducción elegidos en el panel. La usan la web y la vista previa del editor.
import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import {
  isVideoSrc,
  readVideo,
  videoPoster,
  type MediaFrame,
  type MediaItem,
  type VideoOptions,
} from "../../application/media";
import { readFrame } from "./frame";

function frameStyle({ fit, x, y, zoom }: MediaFrame): CSSProperties {
  if (fit === "contain") return { objectFit: "contain" };
  const origin = `${x}% ${y}%`;
  return {
    objectFit: "cover",
    objectPosition: origin,
    // El zoom crece desde el mismo punto: el foco elegido no se sale del marco
    transform: zoom > 1 ? `scale(${zoom})` : undefined,
    transformOrigin: origin,
  };
}

/**
 * <video> que respeta los ajustes del panel:
 * - recorte: empieza en `start` y al llegar a `end` vuelve al inicio (bucle) o se para;
 *   el archivo no se corta, solo lo que se reproduce
 * - automático: solo mientras está a la vista; si el navegador bloquea el audio,
 *   arranca silenciado (el visitante lo activa con los controles o, sin ellos, con su
 *   primer clic o tecla)
 * - controles nativos solo si se activaron en el panel; sin ellos no hay ningún botón
 *   (decisión del autor: el vídeo se reproduce solo, también con «reducir movimiento»)
 * `controls` fuerza mostrar/ocultar los controles.
 * Sin controles nativos se oculta también el botón de ventana flotante que pone el
 * navegador: el sitio tiene el suyo (MediaPipButton).
 */
/** Lo que un carrusel necesita para llevar la reproducción */
export interface PlaybackProps {
  /** false: parado aunque sea automático. true con un vídeo no automático: lo arranca */
  playing?: boolean;
  videoRef?: RefObject<HTMLVideoElement | null>;
  /** Ya hay un fotograma que enseñar */
  onReady?: () => void;
  /** Avance dentro del recorte, 0…1 */
  onProgress?: (ratio: number) => void;
  /** Llegó al final (o al fin del recorte). Con esto el vídeo no se repite */
  onFinished?: () => void;
}

const inPip = (el: HTMLVideoElement) => document.pictureInPictureElement === el;

export function SegmentVideo({
  src,
  video,
  label,
  controls,
  className = "",
  style,
  onError,
  preload = "metadata",
  poster,
  playing,
  videoRef,
  onReady,
  onProgress,
  onFinished,
}: PlaybackProps & {
  src: string;
  video: VideoOptions;
  label?: string;
  controls?: boolean;
  className?: string;
  style?: CSSProperties;
  onError?: () => void;
  preload?: "auto" | "metadata" | "none";
  /** Imagen hasta el primer fotograma */
  poster?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const { muted, autoplay, loop, start, end } = video;
  const showControls = controls ?? video.controls;
  // Fuera de un carrusel manda la opción «automático» del panel
  const shouldPlay = playing ?? autoplay;

  // Valores actuales para los oyentes de la reproducción automática
  const mutedRef = useRef(muted);
  const showControlsRef = useRef(showControls);
  mutedRef.current = muted;
  showControlsRef.current = showControls;

  // El carrusel maneja solo el vídeo a la vista: su ref cambia de elemento con él
  useEffect(() => {
    if (!videoRef) return;
    const el = ref.current;
    videoRef.current = el;
    return () => {
      if (videoRef.current === el) videoRef.current = null;
    };
  }, [videoRef]);

  // El atributo `muted` de React no siempre llega al elemento: se fija la propiedad
  useEffect(() => {
    if (ref.current) ref.current.muted = muted;
  }, [muted]);

  // Cambiar el recorte (editor) recoloca la reproducción dentro del tramo
  useEffect(() => {
    const el = ref.current;
    if (!el || el.readyState < 1) return;
    if (el.currentTime < start || (end != null && el.currentTime >= end)) el.currentTime = start;
  }, [start, end]);

  // Reproducción automática solo con el vídeo a la vista
  useEffect(() => {
    const el = ref.current;
    if (!el || !shouldPlay) return;
    const gestures = ["pointerdown", "keydown"];
    // Sin controles no hay botón de volumen: el primer clic o tecla del visitante
    // (gesto que el navegador acepta) devuelve el sonido elegido en el panel
    const unmute = () => {
      gestures.forEach((type) => window.removeEventListener(type, unmute, true));
      if (!mutedRef.current) el.muted = false;
    };
    const play = () =>
      el.play().catch(() => {
        // Audio bloqueado hasta que el visitante interactúe: se intenta en silencio
        if (!el.muted) {
          el.muted = true;
          el.play().catch(() => {});
          if (!showControlsRef.current) {
            gestures.forEach((type) => window.addEventListener(type, unmute, true));
          }
        }
      });
    let visible = false;
    // En ventana flotante sigue aunque salga de pantalla; al cerrarla se detiene
    const onLeavePip = () => {
      if (!visible) el.pause();
    };
    el.addEventListener("leavepictureinpicture", onLeavePip);
    const cleanup = () => {
      gestures.forEach((type) => window.removeEventListener(type, unmute, true));
      el.removeEventListener("leavepictureinpicture", onLeavePip);
      el.pause();
    };
    if (typeof IntersectionObserver === "undefined") {
      visible = true;
      play();
      return cleanup;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        if (visible) play();
        else if (!inPip(el)) el.pause();
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cleanup();
    };
  }, [shouldPlay, src]);

  const finish = (el: HTMLVideoElement) => {
    // En ventana flotante se repite: pasar al siguiente la cerraría
    if (onFinished && !inPip(el)) {
      onFinished();
      return;
    }
    el.currentTime = start;
    if (loop) el.play().catch(() => {});
    else el.pause();
  };

  return (
    <video
      ref={ref}
      // #t=… muestra el fotograma del inicio del recorte antes de reproducir
      src={start > 0 ? `${src}#t=${start}` : src}
      muted={muted}
      playsInline
      // También los automáticos: al entrar en pantalla, play() descarga el resto
      preload={preload}
      poster={poster}
      // Bucle nativo solo sin recorte (volvería al segundo 0, no al inicio elegido)
      loop={loop && !onFinished && !start && end == null}
      disablePictureInPicture={!showControls}
      controls={showControls}
      aria-label={label || undefined}
      onError={onError}
      onLoadedMetadata={(e) => {
        if (start > 0 && e.currentTarget.currentTime < start) e.currentTarget.currentTime = start;
      }}
      onLoadedData={onReady}
      onTimeUpdate={(e) => {
        const el = e.currentTarget;
        if (end != null && el.currentTime >= end) finish(el);
        else if (el.currentTime < start - 0.3) el.currentTime = start;
        else {
          const length = (end ?? el.duration) - start;
          if (length > 0) onProgress?.(Math.min(1, (el.currentTime - start) / length));
        }
      }}
      onEnded={(e) => {
        if (loop || onFinished) finish(e.currentTarget);
      }}
      className={className}
      style={style}
    />
  );
}

/**
 * Rellena su contenedor (que debe ser `relative` y con overflow oculto).
 * `frame` / `video` (opcionales) sustituyen a los del elemento: vista previa sin guardar.
 */
export function FramedMedia({
  media,
  frame,
  video,
  alt,
  onError,
  loading = "lazy",
  draggable,
  controls,
  onReady,
  ...playback
}: PlaybackProps & {
  media: MediaItem;
  frame?: Partial<MediaFrame> | null;
  video?: Partial<VideoOptions> | null;
  alt?: string;
  onError?: () => void;
  loading?: "lazy" | "eager";
  draggable?: boolean;
  controls?: boolean;
}) {
  const f = frame ? readFrame({ frame }) : readFrame(media);
  const label = alt ?? media.alt ?? "";
  const fill = "absolute inset-0 m-0 block h-full w-full border-0 p-0";

  if (isVideoSrc(media.src)) {
    const poster = videoPoster(media.src);
    return (
      <>
        {/* Debajo del vídeo, que es transparente hasta su primer fotograma: así no se ve en
            negro. No es el atributo `poster` porque hay que saber cuándo ha cargado. */}
        {poster ? (
          <img
            src={poster}
            alt=""
            aria-hidden="true"
            loading={loading}
            draggable={false}
            onLoad={onReady}
            className={fill}
            style={frameStyle(f)}
          />
        ) : null}
        <SegmentVideo
          src={media.src}
          video={video ? readVideo({ video }) : readVideo(media)}
          label={label}
          controls={controls}
          onReady={onReady}
          {...playback}
          onError={onError}
          className={fill}
          style={frameStyle(f)}
        />
      </>
    );
  }

  return (
    <>
      {f.fit === "contain" ? (
        <img
          src={media.src}
          alt=""
          aria-hidden="true"
          loading={loading}
          draggable={false}
          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-xl"
        />
      ) : null}
      <img
        src={media.src}
        alt={label}
        width={640}
        height={360}
        loading={loading}
        draggable={draggable}
        onLoad={onReady}
        onError={onError}
        className={fill}
        style={frameStyle(f)}
      />
    </>
  );
}
