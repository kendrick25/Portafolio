import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { IncomingMessage } from "node:http";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { ADMIN_API_HEADER } from "./src/cms/infrastructure/adminApi.ts";
import { safeFileBase } from "./src/shared/application/text.ts";
import type { ContactEnv } from "./worker/contact.ts";
import {
  buildRobots,
  buildSeoHead,
  buildSitemap,
} from "./src/cms/infrastructure/seo.ts";
import { isGenericName } from "./src/cms/domain/libraryFolders.ts";
import { deployContent } from "./src/cms/domain/deployContent.ts";
import { CONTACT_MAX_BYTES } from "./src/site/domain/contactForm.ts";
import { deployBuildPlugin } from "./server/deployBuild.ts";
import { handleResume } from "./server/resumeApi.ts";
import {
  DOCUMENT_EXTENSIONS,
  IMAGE_EXTENSIONS,
  VIDEO_EXTENSIONS,
  isPosterFile,
  videoPoster,
} from "./src/shared/application/media.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const contentFile = path.join(__dirname, "src", "cms", "infrastructure", "siteContent.json");
const publicImages = path.join(__dirname, "public", "images");
/** Imágenes, vídeos y PDF de la biblioteca (public/images, aunque se llame así) */
const ALLOWED_EXT = new Set(
  [...IMAGE_EXTENSIONS, ...VIDEO_EXTENSIONS, ...DOCUMENT_EXTENSIONS].map((e) => `.${e}`)
);

const MAX_BODY_BYTES = 15 * 1024 * 1024;
/** Cloudflare (Workers static assets) no sirve archivos de más de 25 MiB */
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

type HttpError = Error & { status: number };

function httpError(status: number, message: string): HttpError {
  return Object.assign(new Error(message), { status });
}

/**
 * Carpeta de subida dentro de public/images: admite subcarpetas ("projects/dfacescan-1").
 * Cada tramo se limpia por separado; "." , ".." y tramos vacíos se descartan.
 */
const safeFolder = (raw: unknown): string =>
  String(raw || "")
    .split(/[\\/]+/)
    .map((segment) => segment.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48))
    .filter(Boolean)
    .slice(0, 3)
    .join("/") || "misc";

/**
 * Ruta pública "/images/…" → ruta en disco dentro de public/images.
 * Rechaza rutas fuera de la carpeta, extensiones no permitidas y archivos que no existen.
 */
function resolveLibraryFile(src: unknown): string {
  if (typeof src !== "string" || !src.startsWith("/images/")) {
    throw httpError(400, "Ruta no válida");
  }
  const full = path.resolve(publicImages, decodeURIComponent(src.slice("/images/".length)));
  if (!full.startsWith(publicImages + path.sep)) throw httpError(400, "Ruta no válida");
  if (!ALLOWED_EXT.has(path.extname(full).toLowerCase())) {
    throw httpError(400, "Extensión no permitida");
  }
  if (!fs.existsSync(full)) throw httpError(404, "El archivo no existe");
  return full;
}

const toPublicUrl = (full: string): string =>
  `/images/${path.relative(publicImages, full).split(path.sep).join("/")}`;

/** Archivo de la imagen de un vídeo (exista o no); undefined si `full` no es un vídeo */
const posterFile = (full: string): string | undefined =>
  videoPoster(toPublicUrl(full)) && `${full}.webp`;

/** Cambia de sitio o de nombre un archivo y, si es un vídeo, también su imagen */
function renameLibraryFile(from: string, to: string): void {
  fs.renameSync(from, to);
  const poster = posterFile(from);
  if (poster && fs.existsSync(poster)) fs.renameSync(poster, `${to}.webp`);
}

/**
 * Mueve archivos dentro de public/images, todos o ninguno: si uno falla se deshacen los
 * anteriores. No sobrescribe ni cambia extensiones, y quita las carpetas que quedan vacías.
 */
function moveLibraryFiles(moves: unknown): void {
  if (!Array.isArray(moves)) throw httpError(400, "Faltan los archivos");
  const plan = moves.map(({ from, to }: { from?: unknown; to?: unknown }) => {
    const source = resolveLibraryFile(from);
    const parts = /^\/images\/([a-zA-Z0-9_/-]+)\/([a-zA-Z0-9_-]+)(\.[a-z0-9]+)$/.exec(String(to));
    if (!parts || parts[3] !== path.extname(source).toLowerCase() || safeFolder(parts[1]) !== parts[1]) {
      throw httpError(400, "Destino no válido");
    }
    return { source, target: path.join(publicImages, ...parts[1].split("/"), parts[2] + parts[3]) };
  });
  const done: typeof plan = [];
  try {
    for (const move of plan) {
      if (fs.existsSync(move.target)) throw httpError(409, `Ya existe ${toPublicUrl(move.target)}`);
      fs.mkdirSync(path.dirname(move.target), { recursive: true });
      renameLibraryFile(move.source, move.target);
      done.push(move);
    }
  } catch (err) {
    for (const move of done.reverse()) renameLibraryFile(move.target, move.source);
    throw err;
  }
  for (const { source } of plan) {
    let dir = path.dirname(source);
    while (dir !== publicImages && fs.existsSync(dir) && !fs.readdirSync(dir).length) {
      fs.rmdirSync(dir);
      dir = path.dirname(dir);
    }
  }
}

function readBody(
  req: IncomingMessage,
  limit = MAX_BODY_BYTES,
  tooLarge = "Archivo demasiado grande"
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    // Rechazo antes de leer: así el navegador recibe el 413 y no una conexión cortada
    if (Number(req.headers["content-length"]) > limit) {
      reject(httpError(413, tooLarge));
      return;
    }
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (c: Buffer) => {
      size += c.length;
      if (size > limit) {
        reject(httpError(413, tooLarge));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

/**
 * Anti-CSRF: solo peticiones del propio origen y con el header custom
 * (un <form> de otra web no puede enviarlo sin pasar un preflight).
 */
function isTrustedAdminRequest(req: IncomingMessage): boolean {
  if (req.headers[ADMIN_API_HEADER] !== "1") return false;
  const site = req.headers["sec-fetch-site"];
  if (site && site !== "same-origin") return false;
  const origin = req.headers.origin;
  if (origin) {
    try {
      return new URL(origin).host === req.headers.host;
    } catch {
      return false;
    }
  }
  return true;
}

/** Mensaje y estado de un error lanzado con httpError (el resto: 500) */
const errorStatus = (err: unknown): number | undefined =>
  typeof (err as Partial<HttpError> | null)?.status === "number" ? (err as HttpError).status : undefined;

/** Margen tras «Guardar» en el que un cambio de siteContent.json es del panel */
const PANEL_SAVE_MS = 3000;

function adminApiPlugin(): Plugin {
  /** Último JSON escrito por «Guardar»: ese cambio no debe recargar la página */
  let savedByPanel: string | null = null;
  let savedAt = 0;

  return {
    name: "local-admin-api",
    /**
     * siteContent.json se importa en ContentContext.tsx, que no admite HMR: cualquier
     * cambio recargaría la página entera. Si lo escribió el panel, el navegador ya
     * tiene ese contenido y no hace falta. Editado a mano, sí recarga.
     */
    hotUpdate({ file, read }) {
      if (path.resolve(file) !== contentFile || savedByPanel === null) return;
      // Recién guardado, el vigilante puede avisar con el archivo a medio escribir (en Windows)
      if (Date.now() - savedAt < PANEL_SAVE_MS) return [];
      return Promise.resolve(read()).then((text) => (text === savedByPanel ? [] : undefined));
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? "/", "http://localhost");
        if (!url.pathname.startsWith("/__admin")) return next();

        res.setHeader("Content-Type", "application/json");
        if (!isTrustedAdminRequest(req)) {
          res.statusCode = 403;
          res.end(JSON.stringify({ error: "Forbidden" }));
          return;
        }

        try {
          if (req.method === "GET" && url.pathname === "/__admin/content") {
            const raw = fs.existsSync(contentFile)
              ? fs.readFileSync(contentFile, "utf8")
              : "{}";
            res.setHeader("Content-Type", "application/json");
            res.end(raw);
            return;
          }

          if (req.method === "PUT" && url.pathname === "/__admin/content") {
            const body = await readBody(req);
            JSON.parse(body.toString("utf8"));
            fs.mkdirSync(path.dirname(contentFile), { recursive: true });
            savedByPanel = body.toString("utf8");
            savedAt = Date.now();
            fs.writeFileSync(contentFile, body);
            res.statusCode = 200;
            res.end(JSON.stringify({ ok: true }));
            return;
          }

          // ?details=1 → [{ src, size }] (biblioteca); sin él → [src] (MediaPicker)
          if (req.method === "GET" && url.pathname === "/__admin/images") {
            const list: { src: string; size: number }[] = [];
            const walk = (dir: string) => {
              if (!fs.existsSync(dir)) return;
              for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
                const full = path.join(dir, entry.name);
                if (entry.isDirectory()) walk(full);
                else if (ALLOWED_EXT.has(path.extname(entry.name).toLowerCase()) && !isPosterFile(entry.name)) {
                  list.push({ src: toPublicUrl(full), size: fs.statSync(full).size });
                }
              }
            };
            walk(publicImages);
            list.sort((a, b) => a.src.localeCompare(b.src));
            const details = url.searchParams.get("details") === "1";
            res.end(JSON.stringify(details ? list : list.map((f) => f.src)));
            return;
          }

          // Renombra dentro de la misma carpeta y con la misma extensión; no sobrescribe
          if (req.method === "POST" && url.pathname === "/__admin/images/rename") {
            const { src, name } = JSON.parse((await readBody(req, 4096)).toString("utf8"));
            const from = resolveLibraryFile(src);
            const base = safeFileBase(name ?? "");
            if (!base) throw httpError(400, "Nombre no válido");
            const to = path.join(path.dirname(from), base + path.extname(from).toLowerCase());
            if (to !== from) {
              // En Windows "Logo.png" y "logo.png" son el mismo archivo: se permite cambiar solo mayúsculas
              const sameFile = to.toLowerCase() === from.toLowerCase();
              if (fs.existsSync(to) && !sameFile) throw httpError(409, "Ya existe un archivo con ese nombre");
              renameLibraryFile(from, to);
            }
            res.end(JSON.stringify({ ok: true, url: toPublicUrl(to) }));
            return;
          }

          if (req.method === "POST" && url.pathname === "/__admin/images/move") {
            moveLibraryFiles(JSON.parse((await readBody(req)).toString("utf8")).moves);
            res.end(JSON.stringify({ ok: true }));
            return;
          }

          if (req.method === "DELETE" && url.pathname === "/__admin/images") {
            const file = resolveLibraryFile(url.searchParams.get("src"));
            fs.unlinkSync(file);
            const poster = posterFile(file);
            if (poster) fs.rmSync(poster, { force: true });
            res.end(JSON.stringify({ ok: true }));
            return;
          }

          // Imagen que se ve mientras carga el vídeo `src`; sustituye a la anterior
          if (req.method === "POST" && url.pathname === "/__admin/poster") {
            const poster = posterFile(resolveLibraryFile(url.searchParams.get("src")));
            if (!poster) throw httpError(400, "No es un vídeo");
            fs.writeFileSync(poster, await readBody(req));
            res.end(JSON.stringify({ ok: true }));
            return;
          }

          if (req.method === "POST" && url.pathname === "/__admin/upload") {
            const folder = safeFolder(url.searchParams.get("folder"));
            const destDir = path.join(publicImages, ...folder.split("/"));
            if (path.relative(publicImages, destDir).startsWith("..")) {
              throw httpError(400, "Carpeta no válida");
            }
            // El multipart añade unos bytes de cabeceras al archivo
            const body = await readBody(
              req,
              MAX_UPLOAD_BYTES + 64 * 1024,
              "El archivo supera 25 MB, el máximo por archivo en Cloudflare: comprímelo o recórtalo antes de subirlo"
            );
            fs.mkdirSync(destDir, { recursive: true });
            const contentType = req.headers["content-type"] || "";
            let filename = url.searchParams.get("name") || "";
            let buffer = body;

            if (contentType.includes("multipart/form-data")) {
              const boundary = contentType.split("boundary=")[1];
              if (!boundary) {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: "Bad multipart" }));
                return;
              }
              const parts = body.toString("binary").split(`--${boundary}`);
              let fileField: { name: string; buffer: Buffer } | null = null;
              for (const part of parts) {
                if (!part.includes("filename=")) continue;
                const match =
                  part.match(/filename="([^"]+)"/i) ||
                  part.match(/filename=([^\r\n]+)/i);
                const idx = part.indexOf("\r\n\r\n");
                if (idx === -1) continue;
                const raw = part.slice(idx + 4);
                // Cada parte termina en CRLF antes del siguiente delimitador
                const cleaned = raw.endsWith("\r\n") ? raw.slice(0, -2) : raw;
                fileField = {
                  name: match?.[1]?.trim() ?? "",
                  buffer: Buffer.from(cleaned, "binary"),
                };
              }
              if (!fileField) {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: "No file" }));
                return;
              }
              // El cuerpo se leyó byte a byte: el nombre viene en UTF-8
              filename = Buffer.from(fileField.name, "binary").toString("utf8");
              buffer = fileField.buffer;
            }

            filename = path.basename(filename || "upload.png");
            const ext = path.extname(filename).toLowerCase();
            if (!ALLOWED_EXT.has(ext)) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: "Extensión no permitida" }));
              return;
            }
            // Nunca sobrescribe: si el nombre existe se numera (foto.png → foto-2.png)
            // Un nombre que no dice nada («imagen.png» al pegar) pasa a ser el de su carpeta
            const original = safeFileBase(path.parse(filename).name);
            const base = !original || isGenericName(original) ? folder.split("/").pop()! : original;
            let safe = base + ext;
            for (let n = 2; fs.existsSync(path.join(destDir, safe)); n++) {
              safe = `${base}-${n}${ext}`;
            }
            const outPath = path.join(destDir, safe);
            fs.writeFileSync(outPath, buffer, { flag: "wx" });
            const publicUrl = `/images/${folder}/${safe}`;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ ok: true, url: publicUrl }));
            return;
          }

          if (/^\/__admin\/resume(\/|$)/.test(url.pathname)) {
            const result = await handleResume({
              method: req.method ?? "GET",
              url,
              readJson: async () => JSON.parse((await readBody(req)).toString("utf8")),
              fail: httpError,
            });
            if (result) {
              const isPdf = Buffer.isBuffer(result);
              if (isPdf) res.setHeader("Content-Type", "application/pdf");
              res.end(isPdf ? result : JSON.stringify(result));
              return;
            }
          }

          res.statusCode = 404;
          res.end(JSON.stringify({ error: "Not found" }));
        } catch (err) {
          const status = errorStatus(err);
          res.statusCode = status || 500;
          // Errores propios (httpError) con su mensaje; el resto, completo
          res.end(JSON.stringify({ error: status ? (err as Error).message : String(err) }));
        }
      });
    },
  };
}

/** Variables locales del Worker (mismo archivo que usa `wrangler dev`) */
function readDevVars(): ContactEnv {
  const file = path.join(__dirname, ".dev.vars");
  if (!fs.existsSync(file)) return {};
  const vars: Record<string, string> = {};
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
    if (m?.[1]) vars[m[1]] = (m[2] ?? "").replace(/^["']|["']$/g, "");
  }
  return vars;
}

/**
 * Solo en `npm run dev`: atiende POST /api/contact con la misma lógica del Worker
 * (worker/contact.ts) y los secretos de .dev.vars. En producción lo sirve el Worker.
 */
function contactDevPlugin(): Plugin {
  return {
    name: "contact-dev-function",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url?.split("?")[0] !== "/api/contact") return next();
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.setHeader("Allow", "POST");
          return res.end();
        }
        try {
          const body = await readBody(req, CONTACT_MAX_BYTES + 1);
          const headers = new Headers();
          for (const [key, value] of Object.entries(req.headers)) {
            if (typeof value === "string") headers.set(key, value);
          }
          const request = new Request(`http://${req.headers.host}${req.url}`, {
            method: "POST",
            headers,
            body,
          });
          // Se carga a través de Vite y no con un import en este archivo: contact.ts importa
          // siteContent.json, y todo lo que importa la config reinicia el servidor (y recarga
          // la página) al cambiar, p. ej. con cada «Guardar» del panel
          const { handleContact } = (await server.ssrLoadModule(
            "/worker/contact.ts"
          )) as typeof import("./worker/contact.ts");
          const response = await handleContact(request, readDevVars());
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(await response.text());
        } catch (err) {
          const status = errorStatus(err);
          res.statusCode = status || 500;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(
            JSON.stringify({
              ok: false,
              error: status === 413 ? "payload_too_large" : "internal_error",
            })
          );
        }
      });
    },
  };
}

const SEO_PLACEHOLDER = "<!-- seo:head -->";

/**
 * WhatsApp y otras apps guardan la imagen para compartir por su URL: con la huella del
 * archivo en ella, al cambiar la imagen vuelven a pedirla.
 */
function versionedImage(url: string | undefined): string | undefined {
  if (!url?.startsWith("/images/")) return url;
  const file = path.join(__dirname, "public", decodeURI(url));
  if (!fs.existsSync(file)) return url;
  return `${url}?v=${createHash("sha256").update(fs.readFileSync(file)).digest("hex").slice(0, 8)}`;
}

/** Sin lo oculto en el panel: tampoco debe salir en los metadatos */
function readSiteContent(): Parameters<typeof buildSeoHead>[0] {
  const content = deployContent(JSON.parse(fs.readFileSync(contentFile, "utf8")));
  return { ...content, meta: { ...content.meta, image: versionedImage(content.meta.image) } };
}

/**
 * SEO desde el CMS: inyecta <head> (title, description, favicon, Open Graph,
 * JSON-LD) en index.html y emite robots.txt / sitemap.xml en el build.
 */
function seoPlugin(): Plugin {
  return {
    name: "cms-seo",
    transformIndexHtml(html) {
      if (!html.includes(SEO_PLACEHOLDER)) {
        throw new Error(`index.html necesita el marcador ${SEO_PLACEHOLDER}`);
      }
      return html.replace(SEO_PLACEHOLDER, buildSeoHead(readSiteContent()));
    },
    generateBundle() {
      const content = readSiteContent();
      this.emitFile({ type: "asset", fileName: "robots.txt", source: buildRobots(content) });
      const sitemap = buildSitemap(content);
      if (sitemap) {
        this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap });
      }
    },
  };
}

export default defineConfig({
  // El panel escribe aquí mientras se edita el currículum: no debe recargar la página
  server: { watch: { ignored: ["**/curriculum/**"] } },
  plugins: [
    react(),
    tailwindcss(),
    adminApiPlugin(),
    contactDevPlugin(),
    seoPlugin(),
    deployBuildPlugin(contentFile),
  ],
});
