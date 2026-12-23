// Pintado al cambiar claro ↔ oscuro (contenido: themePaint).
import { clampNumber } from "../number";
import type { ColorMode } from "./theme";

/** Milisegundos que tarda en cruzar la pantalla: menos = más rápido */
export const PAINT_DURATION = Object.freeze({ min: 200, max: 2000, step: 50, default: 1100 });

/** Hacia dónde avanza el pintado */
export const PAINT_DIRECTIONS = [
  { value: "right", label: "Izquierda → derecha" },
  { value: "left", label: "Derecha → izquierda" },
  { value: "down", label: "Arriba → abajo" },
  { value: "up", label: "Abajo → arriba" },
  { value: "down-right", label: "Diagonal ↘", hint: "Desde arriba a la izquierda" },
  { value: "down-left", label: "Diagonal ↙", hint: "Desde arriba a la derecha" },
  { value: "up-right", label: "Diagonal ↗", hint: "Desde abajo a la izquierda" },
  { value: "up-left", label: "Diagonal ↖", hint: "Desde abajo a la derecha" },
  { value: "out", label: "Centro → bordes", hint: "Se abre desde el centro" },
  { value: "in", label: "Bordes → centro", hint: "Se cierra hacia el centro" },
] as const;

export type PaintDirection = (typeof PAINT_DIRECTIONS)[number]["value"];

/** Direcciones sin un lado de salida: crecen en círculo */
export type RoundDirection = Extract<PaintDirection, "out" | "in">;
export const isRound = (direction: PaintDirection): direction is RoundDirection =>
  direction === "out" || direction === "in";

/** Ajuste numérico de un efecto (un deslizador en el panel) */
export interface PaintParam {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  default: number;
  /** Unidad que se muestra tras el valor */
  unit?: string;
}

const percent = (key: string, label: string, value: number, min = 0, max = 100): PaintParam => ({
  key,
  label,
  min,
  max,
  step: 5,
  default: value,
  unit: "%",
});

/** Efectos del pintado, cada uno con sus ajustes */
export const PAINT_EFFECTS = [
  {
    value: "melt",
    label: "Derretido",
    hint: "Pintura espesa que escurre en gotas",
    params: [
      percent("amount", "Cantidad de gotas", 55),
      percent("length", "Largo de las gotas", 30, 5, 60),
      { key: "thickness", label: "Grosor de las gotas", min: 12, max: 90, step: 2, default: 38, unit: "px" },
    ],
  },
  {
    value: "wave",
    label: "Ola",
    hint: "Oleaje con crestas que avanza y se mece",
    params: [
      { key: "height", label: "Altura de las olas", min: 10, max: 180, step: 5, default: 80, unit: "px" },
      { key: "count", label: "Número de olas", min: 1, max: 10, step: 1, default: 3 },
      percent("motion", "Movimiento", 50),
    ],
  },
  {
    value: "fade",
    label: "Difuminado",
    hint: "Un tema se funde con el otro, sin borde",
    params: [
      percent("softness", "Suavidad", 45, 5, 100),
      { key: "tilt", label: "Inclinación", min: -45, max: 45, step: 5, default: 15, unit: "°" },
    ],
  },
  {
    value: "stairs",
    label: "Columnas",
    hint: "Franjas que entran una tras otra",
    params: [
      { key: "count", label: "Número de columnas", min: 3, max: 24, step: 1, default: 8 },
      percent("stagger", "Escalonado", 50, 0, 85),
      percent("disorder", "Desorden", 0),
    ],
  },
  {
    value: "blinds",
    label: "Persianas",
    hint: "Láminas que se abren en cadena",
    params: [
      { key: "count", label: "Número de láminas", min: 3, max: 24, step: 1, default: 10 },
      percent("stagger", "Escalonado", 50, 0, 85),
    ],
  },
  {
    value: "mosaic",
    label: "Mosaico",
    hint: "Cuadros que crecen hasta cubrirlo todo",
    params: [
      { key: "count", label: "Cuadros por lado", min: 3, max: 12, step: 1, default: 7 },
      percent("disorder", "Desorden", 45),
    ],
  },
  {
    value: "ink",
    label: "Gotas de tinta",
    hint: "Manchas que se expanden y se unen",
    params: [
      { key: "count", label: "Cantidad de manchas", min: 2, max: 7, step: 1, default: 4 },
      percent("irregular", "Irregularidad", 50),
    ],
  },
] as const satisfies readonly { value: string; label: string; hint: string; params: readonly PaintParam[] }[];

export type PaintEffect = (typeof PAINT_EFFECTS)[number]["value"];

/** Valores de los ajustes de un efecto, por clave */
export type PaintParams = Record<string, number>;

/** Configuración guardada en el contenido (themePaint) */
export interface ThemePaintConfig {
  enabled?: boolean;
  duration?: number;
  effect?: PaintEffect;
  /** Línea del color de acento en el borde de la pintura */
  edge?: boolean;
  /** Dirección al pasar a modo oscuro */
  toDark?: PaintDirection;
  /** Dirección al pasar a modo claro */
  toLight?: PaintDirection;
  /** Ajustes de cada efecto; los que faltan usan su valor por defecto */
  params?: Partial<Record<PaintEffect, PaintParams>>;
}

/** Configuración lista para usar: `params` son los del efecto elegido */
export interface ThemePaint extends Required<Omit<ThemePaintConfig, "params">> {
  params: PaintParams;
}

const direction = (value: unknown, fallback: PaintDirection): PaintDirection =>
  PAINT_DIRECTIONS.find((d) => d.value === value)?.value ?? fallback;

/** Ajustes disponibles de un efecto */
export const paintParams = (effect: PaintEffect): readonly PaintParam[] =>
  PAINT_EFFECTS.find((e) => e.value === effect)!.params;

/** Lee la configuración del contenido con valores seguros. */
export function readThemePaint(cfg: ThemePaintConfig | undefined): ThemePaint {
  const effect = PAINT_EFFECTS.find((e) => e.value === cfg?.effect)?.value ?? "melt";
  const saved = cfg?.params?.[effect];
  return {
    enabled: cfg?.enabled !== false,
    duration: clampNumber(cfg?.duration, PAINT_DURATION.min, PAINT_DURATION.max, PAINT_DURATION.default),
    effect,
    edge: cfg?.edge === true,
    toDark: direction(cfg?.toDark, "right"),
    toLight: direction(cfg?.toLight, "left"),
    params: Object.fromEntries(
      paintParams(effect).map((p) => [p.key, clampNumber(saved?.[p.key], p.min, p.max, p.default)])
    ),
  };
}

/** Dirección que toca al pasar a `mode` */
export const paintDirection = (cfg: ThemePaint, mode: ColorMode): PaintDirection =>
  mode === "dark" ? cfg.toDark : cfg.toLight;
