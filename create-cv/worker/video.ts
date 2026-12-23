// Vídeos por partes (HTTP Range). Los estáticos de Cloudflare responden siempre el archivo
// entero, y Safari (iPhone, iPad, Mac) no reproduce un vídeo si el servidor no admite partes.

/** «bytes=0-99», «bytes=500-» o «bytes=-500» → [primero, último]; null si no se entiende o son varias */
function parseRange(header: string, size: number): [number, number] | "unsatisfiable" | null {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (!match[1] && !match[2])) return null;
  const from = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const to = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (match[1] && match[2] && Number(match[2]) < from) return null;
  return from >= size || to < from ? "unsatisfiable" : [from, to];
}

/** `asset`: respuesta completa de los estáticos a esa misma petición */
export async function withRange(request: Request, asset: Response): Promise<Response> {
  if (asset.status !== 200 || !asset.headers.get("Content-Type")?.startsWith("video/")) return asset;
  const headers = new Headers(asset.headers);
  headers.set("Accept-Ranges", "bytes");

  const range = request.headers.get("Range");
  const ifRange = request.headers.get("If-Range");
  // Si el archivo cambió desde la parte anterior, va entero
  const sameFile = !ifRange || ifRange === asset.headers.get("ETag");
  if (request.method !== "GET" || !range || !sameFile) {
    return new Response(asset.body, { status: 200, headers });
  }

  const file = await asset.arrayBuffer();
  const size = file.byteLength;
  const part = parseRange(range, size);
  if (part === null) return new Response(file, { status: 200, headers });
  if (part === "unsatisfiable") {
    headers.delete("Content-Length");
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  const [from, to] = part;
  headers.set("Content-Range", `bytes ${from}-${to}/${size}`);
  headers.set("Content-Length", String(to - from + 1));
  return new Response(new Uint8Array(file, from, to - from + 1), { status: 206, headers });
}
