// Imagen de portada de un vídeo de la biblioteca: la captura el propio navegador (sin ffmpeg).
const MAX_WIDTH = 1280;
const QUALITY = 0.75;

const once = (el: HTMLVideoElement, type: "loadeddata" | "seeked") =>
  new Promise<void>((resolve, reject) => {
    el.addEventListener(type, () => resolve(), { once: true });
    el.addEventListener("error", () => reject(new Error("El navegador no puede leer este vídeo")), { once: true });
  });

/** Fotograma de `src` en el segundo `at`, en WebP */
export async function captureFrame(src: string, at: number): Promise<Blob> {
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  try {
    const loaded = once(video, "loadeddata");
    video.src = src;
    await loaded;
    if (at > 0) {
      const seeked = once(video, "seeked");
      video.currentTime = at;
      await seeked;
    }
    const scale = Math.min(1, MAX_WIDTH / video.videoWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", QUALITY));
    if (!blob) throw new Error("No se pudo crear la imagen del vídeo");
    return blob;
  } finally {
    // Suelta el archivo: en Windows, abierto no se puede mover ni borrar
    video.removeAttribute("src");
    video.load();
  }
}
