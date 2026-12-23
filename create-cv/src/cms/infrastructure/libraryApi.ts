// Biblioteca de medios (public/images) a través del API local del panel.
import type { LibraryMove } from "../domain/libraryFolders";
import type { LibraryFile, LibraryStore } from "../domain/ports";
import { adminJson, jsonBody } from "./adminApi";

const IMAGES = "/__admin/images";

export const libraryApi: LibraryStore & {
  details: () => Promise<LibraryFile[]>;
  rename: (src: string, name: string) => Promise<string>;
  remove: (src: string) => Promise<void>;
  upload: (file: File, folder: string) => Promise<string>;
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
    return (await adminJson<{ url: string }>(`/__admin/upload?${query}`, { method: "POST", body })).url;
  },
};
