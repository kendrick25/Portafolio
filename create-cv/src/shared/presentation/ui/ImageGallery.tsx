import { useCallback, useEffect, useRef, useState } from "react";
import { ImageOff } from "lucide-react";
import { isVideoSrc, readVideo, type MediaItem } from "../../application/media";
import { FramedMedia } from "./FramedMedia";
import { Lightbox, type GalleryItem } from "./Lightbox";
import {
  CarouselBar,
  MediaCounter,
  MediaExpandButton,
  MediaPipButton,
  PlaybackBadge,
} from "./MediaControls";
import { useCrossfadeStack, useShowWhenReady } from "./crossfade";
import { useMediaCarousel } from "./useMediaCarousel";

export type { GalleryItem } from "./Lightbox";

/** Galería compartida entre tarjetas (ver ImageGallery) */
export interface GalleryCollection {
  items: GalleryItem[];
  offset: number;
  onClose?: (index: number) => void;
}

const FADE_MS = 500;
/** El siguiente archivo se empieza a descargar al 40 % del actual, no al abrir la página */
const PRELOAD_NEXT_AT = 0.4;

/** Placeholder único para «sin imagen» (vacía, rota o sin referencia): solo el icono */
const NoImage = ({ className = "", label }: { className?: string; label: string }) => (
  <div className={`grid place-items-center text-gray-500 ${className}`} role="img" aria-label={label}>
    <ImageOff aria-hidden="true" className="size-8 opacity-70" />
  </div>
);

/** Un archivo de la galería, con su fundido de entrada */
const Slide = ({
  media,
  label,
  active,
  position,
  broken,
  playing,
  videoRef,
  onShow,
  onBroken,
  onProgress,
  onFinished,
}: {
  media: MediaItem;
  label: string;
  active: boolean;
  /** Puesto en la pila del fundido (-1: aún no se ve) */
  position: number;
  broken: boolean;
  playing: boolean;
  videoRef: { current: HTMLVideoElement | null };
  onShow: () => void;
  onBroken: () => void;
  onProgress?: (ratio: number) => void;
  onFinished?: () => void;
}) => {
  const { markReady } = useShowWhenReady(active, onShow);
  return (
    <div
      aria-hidden={!active}
      inert={!active}
      className={`absolute inset-0 transition-opacity duration-500 ease-out ${
        position >= 0 ? "opacity-100" : "opacity-0"
      }`}
      style={{ zIndex: position + 1 }}
    >
      {broken ? (
        <NoImage className="absolute inset-0" label={`${label}: imagen no disponible`} />
      ) : (
        <FramedMedia
          media={media}
          alt={label}
          loading={active ? "lazy" : "eager"}
          playing={active && playing}
          videoRef={active ? videoRef : undefined}
          onReady={markReady}
          onProgress={active ? onProgress : undefined}
          onFinished={active ? onFinished : undefined}
          onError={() => {
            onBroken();
            markReady();
          }}
        />
      )}
    </div>
  );
};

/**
 * Galería de una tarjeta, con los controles de MICRO-APP: pasa sola (imágenes 5 s, vídeos al
 * terminar), un clic pausa o reanuda y los controles salen al pasar el ratón o enfocar.
 * Con `collection` la pantalla completa recorre los medios de todas las tarjetas (p. ej.
 * todos los certificados): `offset` = posición de la 1.ª imagen de esta tarjeta en `items`;
 * `onClose(i)` recibe el último elemento visto.
 * `fullscreen={false}` quita pantalla completa y ventana flotante (p. ej. «Acerca de mí»).
 * `slideMs`: todos los archivos duran eso, también los vídeos (que se repiten si son cortos).
 * `onIndexChange(i)`: avisa del archivo que se ve.
 * `suspended`: detenida mientras la tapa otra vista (el modal del proyecto).
 * `zoomOnHover`: acercamiento leve al pasar el ratón por la imagen (tarjetas).
 */
export const ImageGallery = ({
  images = [],
  label = "galería",
  flush = false,
  collection,
  fullscreen = true,
  zoomOnHover = false,
  fill = false,
  slideMs,
  onIndexChange,
  suspended = false,
}: {
  images?: MediaItem[];
  label?: string;
  flush?: boolean;
  collection?: GalleryCollection;
  fullscreen?: boolean;
  zoomOnHover?: boolean;
  /** Desde lg ocupa todo el alto de su contenedor en vez de 16:9 (tarjetas anchas) */
  fill?: boolean;
  slideMs?: number;
  onIndexChange?: (index: number) => void;
  suspended?: boolean;
}) => {
  /** Lo que eligió el visitante; null = según el panel (reproducción automática o no) */
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  /** Posición abierta en el visor (null = cerrado) */
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  /** Ya se ha visto algún archivo: antes, el marco no se pinta de negro */
  const [painted, setPainted] = useState(false);
  const [broken, setBroken] = useState(() => new Set<string>());
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const markBroken = useCallback(
    (src: string) => setBroken((prev) => (prev.has(src) ? prev : new Set(prev).add(src))),
    []
  );
  const isBroken = (img: MediaItem | undefined) => !img?.src || broken.has(img.src);
  // Un vídeo roto no termina nunca: cuenta como imagen para que el carrusel siga
  const playsAsVideo = (i: number) => isVideoSrc(images[i]?.src) && !isBroken(images[i]);

  const lightbox = lightboxIndex !== null;
  const { index, progress, setProgress, inView, stageRef, goTo, seekImage } = useMediaCarousel({
    count: images.length,
    isVideo: (i) => slideMs === undefined && playsAsVideo(i),
    slideMs,
    paused: Boolean(userPaused) || lightbox || suspended,
  });

  useEffect(() => {
    onIndexChange?.(index);
  }, [index, onIndexChange]);

  const ids = images.map((img, i) => `${img.src}-${i}`);
  const { stack, show } = useCrossfadeStack(ids[index] ?? "", ids, FADE_MS);

  const current = images[index];
  if (!current) {
    return (
      <NoImage
        className={`${flush ? "w-full mb-0" : "mb-4"} aspect-video border border-dashed border-white/10 bg-white/[0.02]`}
        label={`${label}: sin imágenes`}
      />
    );
  }

  const many = images.length > 1;
  const currentIsVideo = playsAsVideo(index);
  const options = readVideo(current);
  // Con controles nativos (elegidos en el panel) el vídeo se maneja desde su propia barra
  const nativeControls = currentIsVideo && options.controls;
  const paused = userPaused ?? (currentIsVideo && !options.autoplay);
  const canPause = (many || currentIsVideo) && !nativeControls;
  const nextIndex = many && inView && progress >= PRELOAD_NEXT_AT ? (index + 1) % images.length : -1;

  const lightboxItems = collection?.items ?? images;
  const offset = collection?.offset ?? 0;
  const openLightbox = () => {
    // Con controles nativos el visitante pudo arrancarlo por su cuenta
    videoRef.current?.pause();
    setLightboxIndex(offset + index);
  };
  const closeLightbox = () => {
    if (lightboxIndex === null) return;
    const own = lightboxIndex - offset;
    // Si se cerró en una imagen de esta tarjeta, la tarjeta la muestra
    if (own !== index && own >= 0 && own < images.length) goTo(own);
    setLightboxIndex(null);
    collection?.onClose?.(lightboxIndex);
  };

  const seek = (ratio: number) => {
    const video = videoRef.current;
    if (!currentIsVideo || !video || slideMs !== undefined) {
      seekImage(ratio);
      return;
    }
    const end = options.end ?? video.duration;
    if (!Number.isFinite(end)) return;
    video.currentTime = options.start + ratio * (end - options.start);
    setProgress(ratio);
  };

  const reveal =
    "opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100 pointer-coarse:opacity-100";

  return (
    <div className={`${flush ? "w-full" : "mb-4"} ${fill ? "lg:h-full" : ""}`}>
      <div
        ref={stageRef}
        className={`relative isolate w-full aspect-video overflow-hidden group m-0 p-0 ${fill ? "lg:aspect-auto lg:h-full lg:min-h-[23.5rem]" : ""} ${
          isBroken(current) || !painted ? "bg-white/[0.02]" : "bg-black"
        }`}
      >
        {/* El acercamiento va en un envoltorio: el encuadre (zoom del panel) usa su propio
            transform dentro. Sin él en vídeos con controles, que quedarían recortados. */}
        <div
          className={`absolute inset-0 isolate ${
            zoomOnHover && !nativeControls
              ? "transition-transform duration-500 ease-out group-hover:scale-105"
              : ""
          }`}
        >
          {images.map((img, i) => {
            const id = ids[i]!;
            return i === index || i === nextIndex || stack.includes(id) ? (
              <Slide
                key={id}
                media={img}
                label={img.alt ?? `${label} ${i + 1}`}
                active={i === index}
                position={stack.indexOf(id)}
                broken={isBroken(img)}
                playing={!paused && !lightbox && !suspended}
                videoRef={videoRef}
                onShow={() => {
                  setPainted(true);
                  show(id);
                }}
                onBroken={() => markBroken(img.src)}
                onProgress={many && slideMs === undefined ? setProgress : undefined}
                onFinished={many && slideMs === undefined ? () => goTo(index + 1) : undefined}
              />
            ) : null;
          })}
        </div>

        {canPause ? (
          <button
            type="button"
            onClick={() => setUserPaused(!paused)}
            aria-label={`${paused ? "Reproducir" : "Pausar"} ${label}`}
            className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
          />
        ) : null}
        <PlaybackBadge paused={canPause && paused} idle={userPaused === null} />

        <div
          className={`pointer-events-none absolute inset-x-3 top-3 z-20 flex items-start justify-between gap-2 ${reveal}`}
        >
          {many ? <MediaCounter index={index} total={images.length} /> : <span />}
          {fullscreen && !isBroken(current) ? (
            <div className="pointer-events-auto flex items-center gap-2 pointer-coarse:gap-3">
              {currentIsVideo ? <MediaPipButton videoRef={videoRef} /> : null}
              <MediaExpandButton onClick={openLightbox} />
            </div>
          ) : null}
        </div>

        {many ? (
          <div
            className={`pointer-events-none absolute inset-x-0 z-20 flex justify-center ${reveal} ${
              nativeControls ? "bottom-16" : "bottom-3"
            }`}
          >
            <div className="pointer-events-auto">
              <CarouselBar
                progress={progress}
                onPrev={() => goTo(index - 1)}
                onNext={() => goTo(index + 1)}
                onSeek={seek}
              />
            </div>
          </div>
        ) : null}
      </div>

      {/* Portal a body: ancestros con transform (reveal) convierten fixed en relativo a ellos */}
      {lightbox && lightboxIndex < lightboxItems.length ? (
        <Lightbox
          items={lightboxItems}
          index={lightboxIndex}
          onIndexChange={setLightboxIndex}
          onClose={closeLightbox}
          label={label}
          isBroken={isBroken}
          markBroken={markBroken}
        />
      ) : null}
    </div>
  );
};
