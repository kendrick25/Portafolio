// Build de producción sin lo oculto en el panel: ni su contenido ni sus archivos.
import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { deployContent } from "../src/cms/domain/deployContent.ts";
import { formatBytes } from "../src/shared/application/files.ts";
import { isPosterFile } from "../src/shared/application/media.ts";

/** Lo generado que puede nombrar un archivo de la biblioteca */
const TEXT_FILE = /\.(?:html|js|css|json|xml|txt|webmanifest|svg)$/i;

const listFiles = (dir: string): string[] =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => path.join(entry.parentPath, entry.name))
    : [];

const isModule = (id: string, file: string) => id.split("?")[0]!.replaceAll("\\", "/").endsWith(file);

/** Quita de `outDir`/images lo que ninguna página, estilo o script publicado nombra */
function pruneImages(outDir: string): { count: number; bytes: number } {
  const images = path.join(outDir, "images");
  const published = listFiles(outDir)
    .filter((file) => TEXT_FILE.test(file) && !file.startsWith(images + path.sep))
    .map((file) => fs.readFileSync(file, "utf8"))
    .join("\n");
  const dropped = { count: 0, bytes: 0 };
  for (const file of listFiles(images)) {
    const own = `/${path.relative(outDir, file).replaceAll("\\", "/")}`;
    // La imagen de un vídeo se queda si se publica el vídeo
    const url = isPosterFile(own) ? own.replace(/\.webp$/i, "") : own;
    if (published.includes(url) || published.includes(encodeURI(url))) continue;
    dropped.count += 1;
    dropped.bytes += fs.statSync(file).size;
    fs.rmSync(file);
  }
  return dropped;
}

/** `contentFile`: siteContent.json. Solo actúa en `vite build`; public/ y el JSON no se tocan */
export function deployBuildPlugin(contentFile: string): Plugin {
  let outDir = "";
  return {
    name: "deploy-build",
    apply: "build",
    enforce: "pre",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    load(id) {
      if (isModule(id, "/cms/infrastructure/siteContent.json")) {
        return JSON.stringify(deployContent(JSON.parse(fs.readFileSync(contentFile, "utf8"))));
      }
      // El contenido publicado ya trae los valores por defecto: sus textos tampoco van aparte
      if (isModule(id, "/cms/domain/defaultContent.ts")) {
        return `export { default } from ${JSON.stringify(contentFile.replaceAll("\\", "/"))};`;
      }
      return null;
    },
    closeBundle() {
      const { count, bytes } = pruneImages(outDir);
      if (count) this.info(`${count} archivo(s) que la web no usa quedan fuera del build (${formatBytes(bytes)})`);
    },
  };
}
