import { useCallback, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../hooks/motion";

/** Lo que dura una imagen; un vídeo dura lo que dure (o su recorte), salvo que se diga otra cosa */
const SLIDE_MS = 5000;

/**
 * Carrusel de medios (mismo comportamiento que en MICRO-APP): las imágenes pasan solas a
 * los 5 s y los vídeos al terminar. Se detiene en pausa y fuera de pantalla. Con «reducir
 * movimiento» las imágenes no avanzan solas.
 */
export function useMediaCarousel({
  count,
  isVideo,
  paused,
  slideMs = SLIDE_MS,
}: {
  count: number;
  /** ¿El archivo actual es un vídeo? Lo dice quien pinta, según el índice */
  isVideo: (index: number) => boolean;
  paused: boolean;
  slideMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [inView, setInView] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const elapsed = useRef(0);

  // Si el panel borra imágenes, el índice guardado puede quedar fuera de rango
  const safeIndex = Math.min(index, Math.max(0, count - 1));

  const goTo = useCallback(
    (next: number) => {
      if (count < 1) return;
      elapsed.current = 0;
      setProgress(0);
      setIndex((next + count) % count);
    },
    [count]
  );

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const io = new IntersectionObserver(([entry]) => setInView(Boolean(entry?.isIntersecting)), {
      threshold: 0.25,
    });
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const timed = count > 1 && inView && !paused && !isVideo(safeIndex);
  useEffect(() => {
    if (!timed || prefersReducedMotion()) return;
    let last: number | null = null;
    let frame = requestAnimationFrame(function tick(now) {
      // Tope: al volver de otra pestaña no se salta el tiempo de golpe
      // Un vídeo en ventana flotante detiene el paso: cambiar de archivo la cerraría.
      const held = stageRef.current?.contains(document.pictureInPictureElement);
      elapsed.current += last === null || held ? 0 : Math.min(100, now - last);
      last = now;
      if (elapsed.current >= slideMs) {
        goTo(safeIndex + 1);
        return;
      }
      setProgress(elapsed.current / slideMs);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [timed, safeIndex, goTo, slideMs]);

  /** Mueve el tiempo de la imagen actual (0…1) */
  const seekImage = (ratio: number) => {
    elapsed.current = ratio * slideMs;
    setProgress(ratio);
  };

  return { index: safeIndex, progress, setProgress, inView, stageRef, goTo, seekImage };
}
