import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { ADMIN_API_HEADER } from "./src/cms/infrastructure/adminApi.js";
import {
  buildRobots,
  buildSeoHead,
  buildSitemap,
} from "./src/cms/infrastructure/seo.js";
import { handleContact } from "./worker/contact.js";
import { DOCUMENT_EXTENSIONS, IMAGE_EXTENSIONS, VIDEO_EXTENSIONS } from "./src/shared/application/media.js";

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

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

/** Nombre de archivo seguro (sin extensión): mismo criterio que al subir */
const safeBaseName = (name) =>
  String(name)
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

/**
 * Ruta pública "/images/…" → ruta en disco dentro de public/images.
 * Rechaza rutas fuera de la carpeta, extensiones no permitidas y archivos que no existen.
 */
function resolveLibraryFile(src) {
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

const toPublicUrl = (full) =>
  `/images/${path.relative(publicImages, full).split(path.sep).join("/")}`;

function readBody(req, limit = MAX_BODY_BYTES, tooLarge = "Archivo demasiado grande") {
  return new Promise((resolve, reject) => {
    // Rechazo antes de leer: así el navegador recibe el 413 y no una conexión cortada
    if (Number(req.headers["content-length"]) > limit) {
      reject(httpError(413, tooLarge));
      return;
    }
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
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
function isTrustedAdminRequest(req) {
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

function adminApiPlugin() {
  return {
    name: "local-admin-api",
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
            fs.writeFileSync(contentFile, body);
            res.statusCode = 200;
            res.end(JSON.stringify({ ok: true }));
            return;
          }

          // ?details=1 → [{ src, size }] (biblioteca); sin él → [src] (MediaPicker)
          if (req.method === "GET" && url.pathname === "/__admin/images") {
            const list = [];
            const walk = (dir) => {
              if (!fs.existsSync(dir)) return;
              for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
                const full = path.join(dir, entry.name);
                if (entry.isDirectory()) walk(full);
                else if (ALLOWED_EXT.has(path.extname(entry.name).toLowerCase())) {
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
            const base = safeBaseName(name ?? "");
            if (!base) throw httpError(400, "Nombre no válido");
            const to = path.join(path.dirname(from), base + path.extname(from).toLowerCase());
            if (to !== from) {
              // En Windows "Logo.png" y "logo.png" son el mismo archivo: se permite cambiar solo mayúsculas
              const sameFile = to.toLowerCase() === from.toLowerCase();
              if (fs.existsSync(to) && !sameFile) throw httpError(409, "Ya existe un archivo con ese nombre");
              fs.renameSync(from, to);
            }
            res.end(JSON.stringify({ ok: true, url: toPublicUrl(to) }));
            return;
          }

          if (req.method === "DELETE" && url.pathname === "/__admin/images") {
            fs.unlinkSync(resolveLibraryFile(url.searchParams.get("src")));
            res.end(JSON.stringify({ ok: true }));
            return;
          }

          if (req.method === "POST" && url.pathname === "/__admin/upload") {
            const folder = (url.searchParams.get("folder") || "misc")
              .replace(/[^a-zA-Z0-9_-]/g, "")
              .slice(0, 64);
            const destDir = path.join(publicImages, folder);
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
              let fileField = null;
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
                  name: match ? match[1].trim() : "",
                  buffer: Buffer.from(cleaned, "binary"),
                };
              }
              if (!fileField) {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: "No file" }));
                return;
              }
              filename = fileField.name;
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
            const base = safeBaseName(path.parse(filename).name) || "imagen";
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

          res.statusCode = 404;
          res.end(JSON.stringify({ error: "Not found" }));
        } catch (err) {
          res.statusCode = err.status || 500;
          // Errores propios (httpError) con su mensaje; el resto, completo
          res.end(JSON.stringify({ error: err.status ? err.message : String(err) }));
        }
      });
    },
  };
}

/** Variables locales del Worker (mismo archivo que usa `wrangler dev`) */
function readDevVars() {
  const file = path.join(__dirname, ".dev.vars");
  if (!fs.existsSync(file)) return {};
  const vars = {};
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
    if (m) vars[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return vars;
}

/**
 * Solo en `npm run dev`: atiende POST /api/contact con la misma lógica del Worker
 * (worker/contact.js) y los secretos de .dev.vars. En producción lo sirve el Worker.
 */
function contactDevPlugin() {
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
          const body = await readBody(req, 16 * 1024 + 1);
          const headers = new Headers();
          for (const [key, value] of Object.entries(req.headers)) {
            if (typeof value === "string") headers.set(key, value);
          }
          const request = new Request(`http://${req.headers.host}${req.url}`, {
            method: "POST",
            headers,
            body,
          });
          const response = await handleContact(request, readDevVars());
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(await response.text());
        } catch (err) {
          res.statusCode = err.status || 500;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(
            JSON.stringify({
              ok: false,
              error: err.status === 413 ? "payload_too_large" : "internal_error",
            })
          );
        }
      });
    },
  };
}

const SEO_PLACEHOLDER = "<!-- seo:head -->";

function readSiteContent() {
  return JSON.parse(fs.readFileSync(contentFile, "utf8"));
}

/**
 * SEO desde el CMS: inyecta <head> (title, description, favicon, Open Graph,
 * JSON-LD) en index.html y emite robots.txt / sitemap.xml en el build.
 */
function seoPlugin() {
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
  plugins: [
    react(),
    tailwindcss(),
    adminApiPlugin(),
    contactDevPlugin(),
    seoPlugin(),
  ],
});
