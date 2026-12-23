// Biblioteca de medios (public/images) a través del API local del panel.
import type { LibraryMove } from "../domain/libraryFolders";
import type { LibraryFile, LibraryStore } from "../domain/ports";
import { isVideoSrc } from "../../shared/application/media";
import { adminJson, jsonBody } from "./adminApi";
import { captureFrame } from "./videoPoster";

const IMAGES = "/__admin/images";

export const libraryApi: LibraryStore & {
  details: () => Promise<LibraryFile[]>;
  rename: (src: string, name: string) => Promise<string>;
  remove: (src: string) => Promise<void>;
  upload: (file: File, folder: string) => Promise<string>;
  /** Crea (o rehace) la imagen que se ve mientras carga un vídeo, con el fotograma del segundo `at` */
  savePoster: (src: string, at?: number) => Promise<void>;
} = {
  list: () => adminJson<string[]>(IMAGES),
  details: () => adminJson<LibraryFile[]>(`${IMAGES}?details=1`),
  move: async (moves: LibraryMove[]) => {
    await adminJson(`${IMAGES}/move`, jsonBody("POST", { moves }));
  },
  rename: async (src, name) =>
    (await adminJson<{ url: string }>(`${IMAGES}/rename`, jsonBody("POST", { src, name }))).url,
  remove: async (src) => {
    await adminJson(`${IMAGES}?src=${encodeURIComponent(src)}`, { method: "DELETE" });
  },
  upload: async (file, folder) => {
    const body = new FormData();
    body.append("file", file);
    const query = `folder=${encodeURIComponent(folder)}&name=${encodeURIComponent(file.name)}`;
    const { url } = await adminJson<{ url: string }>(`/__admin/upload?${query}`, { method: "POST", body });
    // Sin ella el vídeo también funciona: solo tarda más en verse
    if (isVideoSrc(url)) await libraryApi.savePoster(url).catch((err) => console.warn("[biblioteca]", err));
    return url;
  },
  savePoster: async (src, at = 0) => {
    const body = await captureFrame(src, at);
    await adminJson(`/__admin/poster?src=${encodeURIComponent(src)}`, { method: "POST", body });
  },
};
