// API local del currículum (solo `npm run dev`; la monta vite.config.ts en /__admin/resume).
// Los datos y los PDF viven en curriculum/, fuera de public/: nada se publica hasta que se elige
// un PDF para la web; entonces se copia a public/images/cv.
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildResumeHtml, type Resume } from "../src/cms/domain/resume.ts";
import { safeFileBase } from "../src/shared/application/text.ts";
import type { ResumePdf } from "../src/cms/domain/resumePdf.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataFile = path.join(root, "curriculum", "datos.json");
const pdfDir = path.join(root, "curriculum", "pdf");
const webDir = path.join(root, "public", "images", "cv");
const contentFile = path.join(root, "src", "cms", "infrastructure", "siteContent.json");
const fontDir = path.join(root, "server", "fonts");

interface Context {
  method: string;
  url: URL;
  readJson: () => Promise<Record<string, unknown>>;
  fail: (status: number, message: string) => Error;
}

const isFile = (file: string | undefined): file is string => Boolean(file) && fs.existsSync(file!);

/** Chrome, Edge o Chromium instalados (Windows trae Edge). CHROME_PATH manda si existe */
function findBrowser(): string | undefined {
  const { env } = process;
  const windows = [env.PROGRAMFILES, env["PROGRAMFILES(X86)"], env.LOCALAPPDATA]
    .filter((dir): dir is string => Boolean(dir))
    .flatMap((dir) => [
      path.join(dir, "Google", "Chrome", "Application", "chrome.exe"),
      path.join(dir, "Microsoft", "Edge", "Application", "msedge.exe"),
    ]);
  return [
    env.CHROME_PATH,
    ...windows,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/microsoft-edge",
  ].find(isFile);
}

const fontCss = (): string =>
  [
    ["Carlito-Regular.ttf", 400],
    ["Carlito-Bold.ttf", 700],
  ]
    .map(([file, weight]) => {
      const data = fs.readFileSync(path.join(fontDir, String(file))).toString("base64");
      return `@font-face{font-family:Carlito;font-weight:${weight};src:url(data:font/ttf;base64,${data})}`;
    })
    .join("");

/** Imprime el currículum a PDF con el navegador instalado, en un perfil temporal */
async function printPdf(resume: Resume, fail: Context["fail"]): Promise<Buffer> {
  const browser = findBrowser();
  if (!browser) {
    throw fail(501, "No encuentro Chrome ni Edge para generar el PDF: instala uno o indica su ruta en CHROME_PATH");
  }
  const work = fs.mkdtempSync(path.join(os.tmpdir(), "curriculum-"));
  try {
    const html = path.join(work, "cv.html");
    const out = path.join(work, "cv.pdf");
    fs.writeFileSync(html, buildResumeHtml(resume, fontCss()));
    const args = [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--disable-extensions",
      `--user-data-dir=${path.join(work, "perfil")}`,
      "--no-pdf-header-footer",
      `--print-to-pdf=${out}`,
      pathToFileURL(html).href,
    ];
    if (process.getuid?.() === 0) args.unshift("--no-sandbox");
    await new Promise<void>((resolve) => {
      // El código de salida no es fiable en todas las versiones: lo que cuenta es el archivo
      execFile(browser, args, { timeout: 45_000, windowsHide: true }, () => resolve());
    });
    // En Windows el proceso puede volver un instante antes de terminar de escribir
    for (let i = 0; i < 40; i++) {
      const pdf = isFile(out) ? fs.readFileSync(out) : null;
      if (pdf?.subarray(-1024).includes("%%EOF")) return pdf;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    throw fail(500, "El navegador no llegó a crear el PDF. Vuelve a intentarlo.");
  } finally {
    try {
      fs.rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {
      /* Windows puede tener el perfil bloqueado: es la carpeta temporal del sistema */
    }
  }
}

/** Páginas de un PDF; 0 si van comprimidas y no se pueden contar */
const countPages = (file: string): number =>
  (fs.readFileSync(file, "latin1").match(/\/Type\s*\/Page(?![a-zA-Z])/g) ?? []).length;

const pdfsIn = (dir: string): string[] =>
  fs.existsSync(dir) ? fs.readdirSync(dir).filter((name) => /\.pdf$/i.test(name)) : [];

function listPdfs(): ResumePdf[] {
  const generated = pdfsIn(pdfDir);
  const describe = (dir: string, name: string, origin: ResumePdf["origin"]): ResumePdf => {
    const file = path.join(dir, name);
    const { size, mtimeMs } = fs.statSync(file);
    return { name, origin, size, modified: mtimeMs, pages: countPages(file) };
  };
  return [
    ...generated.map((name) => describe(pdfDir, name, "generated")),
    // Copias publicadas de un generado: ya salen arriba
    ...pdfsIn(webDir).filter((name) => !generated.includes(name)).map((name) => describe(webDir, name, "uploaded")),
  ].sort((a, b) => b.modified - a.modified);
}

/** Nombre de archivo seguro, sin tildes y con extensión .pdf */
const safeName = (raw: unknown): string => {
  const base = safeFileBase(String(raw ?? "").replace(/\.pdf$/i, ""), 80);
  return base ? `${base}.pdf` : "";
};

function freeName(raw: unknown): string {
  const name = safeName(raw) || "Curriculum.pdf";
  const taken = new Set([...pdfsIn(pdfDir), ...pdfsIn(webDir)].map((n) => n.toLowerCase()));
  let free = name;
  for (let n = 2; taken.has(free.toLowerCase()); n++) free = name.replace(/\.pdf$/, `-${n}.pdf`);
  return free;
}

/** ¿El contenido guardado enlaza este PDF? */
const isPublished = (name: string): boolean =>
  fs.readFileSync(contentFile, "utf8").includes(JSON.stringify(`/images/cv/${name}`));

/** Atiende /__admin/resume…; undefined = ruta desconocida */
export async function handleResume({ method, url, readJson, fail }: Context): Promise<object | Buffer | undefined> {
  const route = `${method} ${url.pathname.slice("/__admin/resume".length)}`;

  /** Archivo de la lista a partir de su nombre: solo los que existen, nunca rutas */
  const find = (name: unknown): ResumePdf & { file: string } => {
    const pdf = listPdfs().find((p) => p.name === name);
    if (!pdf) throw fail(404, "El PDF ya no existe");
    return { ...pdf, file: path.join(pdf.origin === "generated" ? pdfDir : webDir, pdf.name) };
  };
  const findUnpublished = (name: unknown) => {
    const pdf = find(name);
    if (isPublished(pdf.name)) throw fail(409, "Es el PDF que se abre en la web: elige otro antes");
    return pdf;
  };
  /** Quita de la web las copias de generados que ya nadie enlaza */
  const cleanCopies = () => {
    const generated = pdfsIn(pdfDir);
    for (const name of pdfsIn(webDir)) {
      if (generated.includes(name) && !isPublished(name)) fs.unlinkSync(path.join(webDir, name));
    }
  };

  switch (route) {
    case "GET ":
      return { resume: fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, "utf8")) : null };
    case "PUT ": {
      const { resume } = await readJson();
      if (!resume || typeof resume !== "object") throw fail(400, "Faltan los datos del currículum");
      fs.mkdirSync(path.dirname(dataFile), { recursive: true });
      fs.writeFileSync(dataFile, JSON.stringify(resume, null, 2));
      return { ok: true };
    }
    case "GET /pdfs":
      return listPdfs();
    case "GET /pdfs/file":
      return fs.readFileSync(find(url.searchParams.get("name")).file);
    case "POST /pdfs": {
      const { resume, name } = await readJson();
      if (!resume || typeof resume !== "object") throw fail(400, "Faltan los datos del currículum");
      const pdf = await printPdf(resume as Resume, fail);
      const free = freeName(name);
      fs.mkdirSync(pdfDir, { recursive: true });
      fs.writeFileSync(path.join(pdfDir, free), pdf, { flag: "wx" });
      return { name: free };
    }
    case "POST /pdfs/rename": {
      const body = await readJson();
      const pdf = findUnpublished(body.name);
      const to = safeName(body.to);
      if (!to) throw fail(400, "Nombre no válido");
      if (to.toLowerCase() !== pdf.name.toLowerCase() && freeName(to) !== to) {
        throw fail(409, "Ya existe un PDF con ese nombre");
      }
      cleanCopies();
      fs.renameSync(pdf.file, path.join(path.dirname(pdf.file), to));
      return { name: to };
    }
    case "POST /pdfs/publish": {
      const pdf = find((await readJson()).name);
      if (pdf.origin === "generated") {
        fs.mkdirSync(webDir, { recursive: true });
        fs.copyFileSync(pdf.file, path.join(webDir, pdf.name));
      }
      return { href: `/images/cv/${pdf.name}` };
    }
    case "POST /pdfs/clean":
      cleanCopies();
      return { ok: true };
    case "DELETE /pdfs": {
      const pdf = findUnpublished(url.searchParams.get("name"));
      cleanCopies();
      fs.unlinkSync(pdf.file);
      return { ok: true };
    }
  }
  return undefined;
}
