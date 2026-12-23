/** Actualiza un camino anidado sin mutar: updatePath(content, ["home", "paragraph"], valor) */
export function updatePath<T>(obj: T, path: (string | number)[], value: unknown): T {
  if (path.length === 0) return value as T;
  const [head, ...rest] = path as [string | number, ...(string | number)[]];
  const node = obj as Record<string | number, unknown>;
  const base = (Array.isArray(obj) ? [...obj] : { ...node }) as Record<string | number, unknown>;
  base[head] = rest.length
    ? updatePath(node[head] ?? (typeof rest[0] === "number" ? [] : {}), rest, value)
    : value;
  return base as T;
}
