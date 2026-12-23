// Estilos y tipos que comparten las piezas del editor del currículum.
import type { Resume } from "../domain/resume";

export const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400";

export const btn = `inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 text-xs font-semibold text-gray-200 transition-colors hover:bg-white/10 disabled:pointer-events-none disabled:opacity-40 ${focusRing}`;

export type Patch = (changes: Partial<Resume>) => void;
