import {
  ArrowDown,
  ArrowDownLeft,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  Blend,
  Blinds,
  Columns3,
  Droplet,
  Droplets,
  Grid2x2,
  Maximize2,
  Minimize2,
  RotateCcw,
  Waves,
} from "lucide-react";
import {
  PAINT_DIRECTIONS,
  PAINT_DURATION,
  PAINT_EFFECTS,
  paintParams,
  readThemePaint,
  type PaintDirection,
  type PaintEffect,
} from "../../../shared/application/theme/themePaint";
import type { IconComponent } from "../../../shared/presentation/icons/IconRegistry";
import { useContent } from "../../application";
import type { PanelProps } from "../contentProps";
import { AdminSection } from "../molecules/AdminSection";
import { CheckField } from "../molecules/CheckField";
import { SelectField } from "../molecules/SelectField";
import { Slider } from "../molecules/Slider";

/** Pintado al cambiar claro ↔ oscuro: velocidad y dirección de cada cambio */
const EFFECT_ICONS: Record<PaintEffect, IconComponent> = {
  melt: Droplets,
  wave: Waves,
  fade: Blend,
  stairs: Columns3,
  blinds: Blinds,
  mosaic: Grid2x2,
  ink: Droplet,
};

const EFFECT_OPTIONS = PAINT_EFFECTS.map(({ value, label, hint }) => ({
  value,
  label,
  hint,
  icon: EFFECT_ICONS[value],
}));

const DIRECTION_ICONS: Record<PaintDirection, IconComponent> = {
  right: ArrowRight,
  left: ArrowLeft,
  down: ArrowDown,
  up: ArrowUp,
  "down-right": ArrowDownRight,
  "down-left": ArrowDownLeft,
  "up-right": ArrowUpRight,
  "up-left": ArrowUpLeft,
  out: Maximize2,
  in: Minimize2,
};

const DIRECTION_OPTIONS = PAINT_DIRECTIONS.map((d) => ({ ...d, icon: DIRECTION_ICONS[d.value] }));

export function ThemePaintEditor({ content, set }: PanelProps) {
  const { colorMode, toggleColorMode } = useContent();
  const paint = readThemePaint(content.themePaint);
  const { min, max, step } = PAINT_DURATION;
  const effectLabel = PAINT_EFFECTS.find((e) => e.value === paint.effect)?.label;
  return (
    <AdminSection title="Cambio de modo claro / oscuro">
      <CheckField
        label="Animación de pintado"
        hint="El modo nuevo cruza la pantalla como una capa de pintura. Sin ella, el cambio es inmediato."
        checked={paint.enabled}
        onChange={(v) => set(["themePaint", "enabled"], v)}
      />
      <div>
        <Slider
          label="Velocidad"
          value={max + min - paint.duration}
          min={min}
          max={max}
          step={step}
          disabled={!paint.enabled}
          onChange={(v) => set(["themePaint", "duration"], max + min - v)}
          format={() => `${(paint.duration / 1000).toFixed(2)} s`}
        />
        <div className={`flex justify-between text-[11px] text-gray-500 ${paint.enabled ? "" : "opacity-40"}`}>
          <span>Lenta</span>
          <span>Rápida</span>
        </div>
      </div>
      <SelectField
        label="Efecto"
        value={paint.effect}
        onChange={(v) => set(["themePaint", "effect"], v)}
        options={EFFECT_OPTIONS}
        disabled={!paint.enabled}
      />
      <fieldset
        disabled={!paint.enabled}
        className="space-y-3 rounded-lg border border-white/10 bg-white/[0.03] p-3"
      >
        <div className="flex min-h-7 items-center justify-between gap-2">
          <span className="text-xs font-medium text-gray-300">Ajustes de «{effectLabel}»</span>
          {content.themePaint?.params?.[paint.effect] ? (
            <button
              type="button"
              onClick={() => set(["themePaint", "params", paint.effect], undefined)}
              className="inline-flex min-h-7 items-center gap-1.5 rounded px-2 text-xs text-gray-400 hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <RotateCcw aria-hidden="true" className="size-3" />
              Restablecer
            </button>
          ) : null}
        </div>
        {paintParams(paint.effect).map((param) => (
          <Slider
            key={`${paint.effect}-${param.key}`}
            label={param.label}
            value={paint.params[param.key] ?? param.default}
            min={param.min}
            max={param.max}
            step={param.step}
            disabled={!paint.enabled}
            onChange={(v) => set(["themePaint", "params", paint.effect, param.key], v)}
            format={(v) => (param.unit ? `${v} ${param.unit}` : String(v))}
          />
        ))}
      </fieldset>
      {/* «Difuminado» no tiene borde que dibujar */}
      {paint.effect === "fade" ? null : (
        <CheckField
          label="Línea de color en el borde"
          hint="Dibuja el borde de la pintura con el color de acento."
          checked={paint.edge}
          onChange={(v) => set(["themePaint", "edge"], v)}
        />
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label="Al pasar a oscuro"
          value={paint.toDark}
          onChange={(v) => set(["themePaint", "toDark"], v)}
          options={DIRECTION_OPTIONS}
          disabled={!paint.enabled}
        />
        <SelectField
          label="Al pasar a claro"
          value={paint.toLight}
          onChange={(v) => set(["themePaint", "toLight"], v)}
          options={DIRECTION_OPTIONS}
          disabled={!paint.enabled}
        />
      </div>
      <button
        type="button"
        onClick={toggleColorMode}
        className="min-h-9 rounded bg-cyan-600 px-3 py-2 text-xs font-medium text-white hover:bg-cyan-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
      >
        Probar: pasar a {colorMode === "light" ? "oscuro" : "claro"}
      </button>
    </AdminSection>
  );
}
