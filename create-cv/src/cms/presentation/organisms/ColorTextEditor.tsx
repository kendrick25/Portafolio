import { useId, useMemo, useRef, useState, type ChangeEvent, type CSSProperties } from "react";
import { resolveTheme, type ColorMode } from "../../../shared/application/theme/theme";
import type { Theme } from "../../../shared/application/theme/defaultTheme";
import { ACCENT, ACCENT_2, joinParts, partsText, type PartPaint } from "../../domain/textParts";
import type { Content, TextPart } from "../../domain/types";
import { ColorField } from "../molecules/ColorField";

interface Range {
  start: number;
  end: number;
}

type Color = string | undefined;

/** Color del tema que se ofrece como botón */
export interface ThemeColor {
  label: string;
  color: Color;
}

const ACCENTS: ThemeColor[] = [
  { label: "Acento 1", color: ACCENT },
  { label: "Acento 2", color: ACCENT_2 },
];

/** Color de cada carácter: así editar el texto o pintar un tramo no depende de los trozos */
const toColors = (parts: TextPart[]): Color[] =>
  parts.flatMap(({ text, color }) => Array<Color>(text.length).fill(color));

const toParts = (text: string, colors: Color[]): TextPart[] =>
  joinParts(Array.from({ length: text.length }, (_, i) => ({ text: text[i] ?? "", color: colors[i] })));

/** Colores tras editar el texto: lo que no cambió conserva el suyo y lo nuevo toma el de al lado */
function recolor(before: string, colors: Color[], after: string, caret: number): Color[] {
  let tail = after.length - caret;
  if (tail > before.length || !before.endsWith(after.slice(caret))) {
    tail = 0;
    while (tail < Math.min(before.length, after.length) && before.at(-1 - tail) === after.at(-1 - tail)) tail++;
  }
  const max = Math.min(before.length, after.length) - tail;
  let head = 0;
  while (head < max && before[head] === after[head]) head++;
  const replaced = before.length - tail > head;
  const color = replaced ? colors[head] : (colors[head - 1] ?? colors[0]);
  return [
    ...colors.slice(0, head),
    ...Array<Color>(after.length - head - tail).fill(color),
    ...colors.slice(before.length - tail),
  ];
}

/** Lo seleccionado o, con solo el cursor, el tramo del mismo color en el que está */
function targetRange(colors: Color[], start: number, end: number): Range | null {
  if (!colors.length) return null;
  if (start !== end) return { start, end };
  const at = Math.max(0, start - 1);
  let from = at;
  let to = at + 1;
  while (from > 0 && colors[from - 1] === colors[at]) from--;
  while (to < colors.length && colors[to] === colors[at]) to++;
  return { start: from, end: to };
}

const paintStyle = ({ from, to }: ReturnType<PartPaint>): CSSProperties =>
  from === to
    ? { color: from }
    : {
        backgroundImage: `linear-gradient(to right, ${from}, ${to})`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
      };

const swatch = ({ from, to }: ReturnType<PartPaint>) => `linear-gradient(to right, ${from}, ${to})`;

function ColoredText({
  parts,
  theme,
  mode,
  paint,
}: {
  parts: TextPart[];
  theme: Theme;
  mode: ColorMode;
  paint: PartPaint;
}) {
  return parts.map(({ text, color }, i) => (
    <span key={i} style={paintStyle(paint(color, theme, mode))}>
      {text}
    </span>
  ));
}

/**
 * Texto de una línea en un solo campo: se escribe normal y se pinta la parte seleccionada.
 * El campo es transparente y debajo se dibuja el mismo texto con sus colores.
 */
export function ColorTextEditor({
  label,
  parts,
  theme: rawTheme,
  themeColors,
  paint: paintOf,
  fontClass,
  onChange,
}: {
  label: string;
  parts: TextPart[];
  theme: Content["theme"];
  /** Colores del tema propios de este texto; los dos acentos se ofrecen siempre */
  themeColors: ThemeColor[];
  paint: PartPaint;
  /** Tipografía y peso con que sale en la página */
  fontClass: string;
  onChange: (parts: TextPart[]) => void;
}) {
  const hintId = useId();
  const palette = [...themeColors, ...ACCENTS];
  const textCls = `text-2xl leading-10 whitespace-pre ${fontClass}`;
  const dark = useMemo(() => resolveTheme(rawTheme, "dark"), [rawTheme]);
  const light = useMemo(() => resolveTheme(rawTheme, "light"), [rawTheme]);
  const mirrorRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<Range | null>(null);

  const text = partsText(parts);
  const colors = toColors(parts);
  // Otro contenido (restablecer, importar) puede dejar la selección fuera del texto
  const range = selection && selection.end <= text.length ? selection : null;
  const current = range ? colors[range.start] : undefined;
  const mixed = range !== null && colors.slice(range.start, range.end).some((c) => c !== current);
  const ownColors = [...new Set(colors)].filter((c) => c && !palette.some(({ color }) => color === c));

  const syncScroll = (input: HTMLInputElement) => {
    if (mirrorRef.current) mirrorRef.current.style.transform = `translateX(${-input.scrollLeft}px)`;
  };

  const onText = (e: ChangeEvent<HTMLInputElement>) => {
    const { value, selectionStart } = e.target;
    const caret = selectionStart ?? value.length;
    const next = recolor(text, colors, value, caret);
    onChange(toParts(value, next));
    setSelection(targetRange(next, caret, caret));
    syncScroll(e.target);
  };

  const paint = (color: Color) => {
    if (!range) return;
    onChange(toParts(text, colors.map((c, i) => (i >= range.start && i < range.end ? color : c))));
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-lg border border-white/15 focus-within:border-cyan-400/70">
        <div className="relative overflow-hidden px-3 py-3" style={{ backgroundColor: dark.page.background }}>
          <div ref={mirrorRef} aria-hidden="true" className={`pointer-events-none relative h-10 ${textCls}`}>
            {range ? (
              <span className="absolute inset-y-0 left-0 text-transparent">
                {text.slice(0, range.start)}
                <span className="rounded-sm bg-cyan-400/20 py-1 ring-1 ring-cyan-400/50">
                  {text.slice(range.start, range.end)}
                </span>
              </span>
            ) : null}
            <span className="relative">
              <ColoredText parts={parts} theme={dark} mode="dark" paint={paintOf} />
            </span>
          </div>
          <input
            value={text}
            onChange={onText}
            onSelect={(e) => {
              const { selectionStart, selectionEnd } = e.currentTarget;
              setSelection(targetRange(colors, selectionStart ?? 0, selectionEnd ?? 0));
              syncScroll(e.currentTarget);
            }}
            onScroll={(e) => syncScroll(e.currentTarget)}
            aria-label={label}
            aria-describedby={hintId}
            spellCheck={false}
            autoComplete="off"
            className={`absolute inset-0 w-full bg-transparent px-3 text-transparent caret-white outline-none selection:bg-cyan-400/25 selection:text-transparent ${textCls}`}
          />
        </div>
        <div
          className="flex items-center justify-between gap-3 overflow-hidden px-3 py-1.5"
          style={{ backgroundColor: light.page.background }}
        >
          <span className={`min-w-0 truncate text-base whitespace-pre ${fontClass}`}>
            <ColoredText parts={parts} theme={light} mode="light" paint={paintOf} />
          </span>
          <span className="shrink-0 text-[11px] text-zinc-600">Modo claro</span>
        </div>
      </div>

      <p id={hintId} className="max-w-[65ch] text-xs text-gray-400">
        Selecciona cualquier parte del texto y elige su color. Si solo colocas el cursor, se pinta el tramo donde está.
      </p>

      <fieldset disabled={!range} className="space-y-3 disabled:opacity-40">
        <legend className="mb-2 max-w-full truncate text-xs font-semibold whitespace-pre text-gray-200">
          {range ? `Color de «${text.slice(range.start, range.end)}»` : "Color"}
        </legend>
        <div className="flex flex-wrap gap-2">
          {[...palette, ...ownColors.map((color) => ({ label: color ?? "", color }))].map(({ label, color }) => {
            const active = range !== null && !mixed && current === color;
            return (
              <button
                key={label}
                type="button"
                onClick={() => paint(color)}
                aria-pressed={active}
                className={`inline-flex min-h-9 items-center gap-2 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 ${
                  active
                    ? "border-cyan-400/60 bg-cyan-500/10 text-white"
                    : "border-white/10 text-gray-300 enabled:hover:bg-white/10 enabled:hover:text-white"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="size-4 rounded-full border border-white/25"
                  style={{ background: swatch(paintOf(color, dark, "dark")) }}
                />
                {label}
              </button>
            );
          })}
        </div>
        <ColorField label="Otro color" value={paintOf(current, dark, "dark").from} onChange={paint} />
      </fieldset>
      <p className="max-w-[65ch] text-xs text-gray-500">
        Los colores con nombre cambian con la paleta del Tema; uno propio se queda fijo.
      </p>
    </div>
  );
}
