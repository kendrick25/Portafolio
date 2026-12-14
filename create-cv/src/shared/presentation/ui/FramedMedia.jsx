// Imagen o vídeo dentro de un marco (galerías 16:9, fondo del hero) con el encuadre
// y la reproducción elegidos en el panel. La usan la web y la vista previa del editor.
import { useEffect, useRef } from "react";
import { clampNumber } from "../../application/number";
import { isVideoSrc, readVideo } from "../../application/media";
import { prefersReducedMotion } from "../hooks/motion";

/** Encuadre por defecto: recortar para llenar el marco, centrado, sin zoom */
export const DEFAULT_FRAME = Object.freeze({ fit: "cover", x: 50, y: 50, zoom: 1 });
export const MAX_ZOOM = 3;

/**
 * Encuadre normalizado de un elemento `{ src, frame? }`.
 * - fit "cover": llena el marco recortando; x/y (0–100 %) eligen qué parte se ve; zoom 1–3
 * - fit "contain": completo, sin recorte (las imágenes, sobre un fondo difuminado de sí mismas)
 */
export function readFrame(item) {
  const f = item?.frame || {};
  return {
    fit: f.fit === "contain" ? "contain" : "cover",
    x: clampNumber(f.x, 0, 100, DEFAULT_FRAME.x),
    y: clampNumber(f.y, 0, 100, DEFAULT_FRAME.y),
    zoom: clampNumber(f.zoom, 1, MAX_ZOOM, DEFAULT_FRAME.zoom),
  };
}

/** ¿El encuadre es el de por defecto? (no hace falta guardarlo) */
export const isDefaultFrame = (frame) =>
  Object.keys(DEFAULT_FRAME).every((k) => frame[k] === DEFAULT_FRAME[k]);

function frameStyle({ fit, x, y, zoom }) {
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
 *   arranca silenciado (el visitante puede activarlo con los controles)
 * - «reducir movimiento»: no arranca solo y muestra controles para darle a play
 * @param {{ src: string, video: ReturnType<typeof readVideo>, label?: string,
 *   controls?: boolean, className?: string, style?: object, onError?: () => void,
 *   preload?: string }} props  `controls` fuerza mostrar/ocultar los controles
 */
export function SegmentVideo({ src, video, label, controls, className = "", style, onError, preload = "metadata" }) {
  const ref = useRef(null);
  const { muted, autoplay: wantsAutoplay, loop, start, end } = video;
  const autoplay = wantsAutoplay && !prefersReducedMotion();
  const showControls = controls ?? (video.controls || (wantsAutoplay && !autoplay));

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
    if (!el || !autoplay) return;
    const play = () =>
      el.play().catch(() => {
        // Audio bloqueado hasta que el visitante interactúe: se intenta en silencio
        if (!el.muted) {
          el.muted = true;
          el.play().catch(() => {});
        }
      });
    if (typeof IntersectionObserver === "undefined") {
      play();
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? play() : el.pause()),
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [autoplay, src]);

  const restart = (el) => {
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
      preload={autoplay ? "auto" : preload}
      // Bucle nativo solo sin recorte (volvería al segundo 0, no al inicio elegido)
      loop={loop && !start && end == null}
      controls={showControls}
      aria-label={label || undefined}
      onError={onError}
      onLoadedMetadata={(e) => {
        if (start > 0 && e.currentTarget.currentTime < start) e.currentTarget.currentTime = start;
      }}
      onTimeUpdate={(e) => {
        const el = e.currentTarget;
        if (end != null && el.currentTime >= end) restart(el);
        else if (el.currentTime < start - 0.3) el.currentTime = start;
      }}
      onEnded={(e) => {
        if (loop) restart(e.currentTarget);
      }}
      className={className}
      style={style}
    />
  );
}

/**
 * Rellena su contenedor (que debe ser `relative` y con overflow oculto).
 * @param {{ media: { src: string, alt?: string, frame?: object, video?: object },
 *   frame?: object, video?: object, alt?: string, onError?: () => void,
 *   loading?: "lazy" | "eager", draggable?: boolean, controls?: boolean }} props
 *   `frame` / `video` (opcionales) sustituyen a los del elemento: vista previa sin guardar
 */
export function FramedMedia({ media, frame, video, alt, onError, loading = "lazy", draggable, controls }) {
  const f = frame ? readFrame({ frame }) : readFrame(media);
  const label = alt ?? media.alt ?? "";
  const fill = "absolute inset-0 m-0 block h-full w-full border-0 p-0";

  if (isVideoSrc(media.src)) {
    return (
      <SegmentVideo
        src={media.src}
        video={video ? readVideo({ video }) : readVideo(media)}
        label={label}
        controls={controls}
        onError={onError}
        className={fill}
        style={frameStyle(f)}
      />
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
        onError={onError}
        className={fill}
        style={frameStyle(f)}
      />
    </>
  );
}
