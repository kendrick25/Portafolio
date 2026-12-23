// Hero: grupos fijos en MasterDetailList (Textos, CTAs, Fondo)
import { CircleCheck, CircleMinus, CircleX, Home as HomeIcon } from "lucide-react";
import { MasterDetailList } from "../../../shared/presentation/ui/MasterDetailList";
import type { PanelProps, SetPath } from "../contentProps";
import type { BlockId } from "../../domain/visibility";
import { blockVisibility } from "../visibility";
import { HideableBlock } from "../molecules/HideableBlock";
import type { ListVisibility } from "../../../shared/presentation/ui/MasterDetailList";
import { CheckField } from "../molecules/CheckField";
import { Field } from "../molecules/Field";
import { SelectField } from "../molecules/SelectField";
import { Slider } from "../molecules/Slider";
import { TextArea } from "../molecules/TextArea";
import { IconField } from "../organisms/IconField";
import { HERO_GREETING, heroPaint } from "../../domain/heroTitle";
import { partsText } from "../../domain/textParts";
import type { HomeContent } from "../../domain/types";
import { ColorTextEditor, type ThemeColor } from "../organisms/ColorTextEditor";
import { AVAILABILITY_STATUS, readAvailability } from "../../../shared/application/availability";
import { readTyping, TYPING_SPEED, typingDuration } from "../../../shared/application/typing";
import { MediaField } from "../organisms/MediaField";

interface Group {
  id: string;
  label: string;
  block?: BlockId;
  /** Su ojo escribe el `enabled` que ya tenía el grupo */
  enabledIn?: "availability" | "inkReveal";
}

const GROUPS: Group[] = [
  { id: "textos", label: "Textos" },
  { id: "availability", label: "Disponibilidad", enabledIn: "availability" },
  { id: "ctaPrimary", label: "CTA primario", block: "home.ctaPrimary" },
  { id: "ctaSecondary", label: "Botón CV", block: "home.ctaSecondary" },
  { id: "showcase", label: "Portadas de proyectos", block: "home.showcase" },
  { id: "images", label: "Fondo", enabledIn: "inkReveal" },
];

function groupVisibility({ content, set }: PanelProps): ListVisibility<Group> {
  const blocks = blockVisibility<Group>(content, set, (group) => group.block);
  return {
    canHide: (group) => Boolean(group.block || group.enabledIn),
    isHidden: (group) => {
      if (group.enabledIn === "availability") return content.home.availability?.enabled === false;
      if (group.enabledIn === "inkReveal") return !content.home.inkReveal?.enabled;
      return blocks.isHidden(group);
    },
    setHidden: (group, hidden) =>
      group.enabledIn ? set(["home", group.enabledIn, "enabled"], !hidden) : blocks.setHidden(group, hidden),
  };
}

/** Mismos nombres que en Tema → Hero */
const TITLE_COLORS: ThemeColor[] = [
  { label: "Nombre", color: undefined },
  { label: "Saludo", color: HERO_GREETING },
];

const LAYERS = [
  { id: "watermark", label: "Marca de agua", hint: "Patrón con el nombre de la marca" },
  { id: "image", label: "Imagen o vídeo", hint: "De la biblioteca, por URL o subido" },
];

const STATUS_ICONS = { available: CircleCheck, limited: CircleMinus, busy: CircleX };
const STATUS_OPTIONS = AVAILABILITY_STATUS.map(({ value, label }) => ({ value, label, icon: STATUS_ICONS[value] }));

function AvailabilityFields({ home, set }: { home: HomeContent; set: SetPath }) {
  const config = home.availability ?? {};
  const update = (key: string, value: unknown) => set(["home", "availability", key], value);
  const status = AVAILABILITY_STATUS.find((s) => s.value === config.status) ?? AVAILABILITY_STATUS[0];
  const shown = readAvailability(config);
  return (
    <div className="grid gap-3">
      <SelectField
        label="Estado"
        value={status.value}
        onChange={(v) => update("status", v)}
        options={STATUS_OPTIONS}
      />
      <Field
        label="Texto (vacío = el del estado)"
        value={config.text}
        placeholder={status.text}
        onChange={(v) => update("text", v)}
      />
      <CheckField
        label="Estoy trabajando actualmente"
        hint="Muestra tu cargo junto a la disponibilidad."
        checked={Boolean(config.working)}
        onChange={(v) => update("working", v)}
      />
      {config.working ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Cargo"
            value={config.role}
            placeholder="Desarrollador web"
            onChange={(v) => update("role", v)}
          />
          <Field
            label="Empresa (opcional)"
            value={config.company}
            onChange={(v) => update("company", v)}
          />
        </div>
      ) : null}
      {shown && config.working && !shown.job ? (
        <p className="text-xs text-amber-300">Escribe el cargo para que se muestre.</p>
      ) : null}
    </div>
  );
}

/** Velocidad de escritura: el deslizador va de lenta (izq.) a rápida (der.) */
function TypingFields({ home, set }: { home: HomeContent; set: SetPath }) {
  const typing = readTyping(home.typing);
  const { min, max, step } = TYPING_SPEED;
  const text = partsText(home.title);
  const seconds = (typingDuration(text, typing.speed) / 1000).toFixed(1);
  return (
    <div className="grid gap-3 rounded-lg border border-white/10 bg-white/[0.02] p-3">
      <CheckField
        label="Animación de escritura"
        hint="El título se escribe letra a letra al abrir la página."
        checked={typing.enabled}
        onChange={(v) => set(["home", "typing", "enabled"], v)}
      />
      <div>
        <Slider
          label="Velocidad"
          value={max + min - typing.speed}
          min={min}
          max={max}
          step={step}
          disabled={!typing.enabled}
          onChange={(v) => set(["home", "typing", "speed"], max + min - v)}
          format={() => `${typing.speed} ms por letra · ${seconds} s`}
        />
        <div className={`flex justify-between text-[11px] text-gray-500 ${typing.enabled ? "" : "opacity-40"}`}>
          <span>Lenta</span>
          <span>Rápida</span>
        </div>
      </div>
    </div>
  );
}

function GroupFields({ id, content, set }: PanelProps & { id: string }) {
  const home = content.home;
  const layer = home.inkReveal?.layer === "image" ? "image" : "watermark";

  switch (id) {
    case "textos":
      return (
        <div className="grid grid-cols-1 gap-3">
          <ColorTextEditor
            label="Título del hero"
            parts={home.title}
            theme={content.theme}
            themeColors={TITLE_COLORS}
            paint={heroPaint}
            fontClass="font-sans font-semibold"
            onChange={(v) => set(["home", "title"], v)}
          />
          <TypingFields home={home} set={set} />
          <HideableBlock id="home.paragraph" name="el párrafo" content={content} set={set}>
            <TextArea
              label="Párrafo"
              value={home.paragraph}
              onChange={(v) => set(["home", "paragraph"], v)}
              rows={4}
            />
          </HideableBlock>
        </div>
      );
    case "availability":
      return <AvailabilityFields home={home} set={set} />;
    case "ctaPrimary":
      return (
        <div className="grid gap-3">
          <IconField
            label="Label"
            value={home.ctaPrimary.label}
            onChange={(v) => set(["home", "ctaPrimary", "label"], v)}
            icon={home.ctaPrimary.icon}
            onIconChange={(v) => set(["home", "ctaPrimary", "icon"], v)}
            endIcon={home.ctaPrimary.endIcon}
            onEndIconChange={(v) => set(["home", "ctaPrimary", "endIcon"], v)}
          />
          <Field
            label="Href"
            value={home.ctaPrimary.href}
            onChange={(v) => set(["home", "ctaPrimary", "href"], v)}
          />
        </div>
      );
    case "ctaSecondary":
      return (
        <div className="grid gap-3">
          <IconField
            label="Label"
            value={home.ctaSecondary.label}
            onChange={(v) => set(["home", "ctaSecondary", "label"], v)}
            icon={home.ctaSecondary.icon}
            onIconChange={(v) => set(["home", "ctaSecondary", "icon"], v)}
          />
          <MediaField
            label="CV (archivo o enlace)"
            kind="document"
            folder="cv"
            placeholder="/images/cv/mi-cv.pdf o https://…"
            value={home.ctaSecondary.href || ""}
            onChange={(v) => set(["home", "ctaSecondary", "href"], v)}
          />
          <p className="text-xs text-gray-500">
            Un PDF o un enlace externo (Drive, LinkedIn…) se abre en otra pestaña; otro tipo de
            archivo se descarga. Sin CV, el botón no se muestra. Los PDF se generan en «Currículum».
          </p>
        </div>
      );
    case "showcase":
      return (
        <p className="text-xs text-gray-400">
          Las portadas pasan solas junto al título, en el orden de «Proyectos». Sale la primera imagen de cada
          proyecto visible.
        </p>
      );
    case "images":
      return (
        <div className="grid gap-4">
          <p className="text-xs text-gray-500">El fondo se descubre al pasar el cursor (efecto tinta).</p>
          <fieldset className="grid gap-2">
            <legend className="mb-1.5 text-xs font-medium text-gray-400">
              Fondo del hero
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {LAYERS.map((option) => (
                <label
                  key={option.id}
                  className="flex cursor-pointer gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-xs text-gray-400 has-[:checked]:border-cyan-400/60 has-[:checked]:bg-cyan-500/10 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cyan-400"
                >
                  <input
                    type="radio"
                    name="hero-ink-layer"
                    value={option.id}
                    checked={layer === option.id}
                    onChange={() => set(["home", "inkReveal", "layer"], option.id)}
                    className="mt-0.5 size-3.5 shrink-0 accent-cyan-400"
                  />
                  <span>
                    <span className="block font-semibold text-gray-100">
                      {option.label}
                    </span>
                    {option.hint}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {layer === "image" ? (
            <MediaField
              label="Imagen o vídeo de fondo"
              folder="hero"
              background
              value={home.inkReveal?.image || ""}
              onChange={(v) => set(["home", "inkReveal", "image"], v)}
              options={home.inkReveal?.imageOptions}
              onOptionsChange={(v) => set(["home", "inkReveal", "imageOptions"], v)}
            />
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label="Tamaño de la mancha (px)"
              type="number"
              min={40}
              max={300}
              value={home.inkReveal?.brushSize}
              onChange={(v) => set(["home", "inkReveal", "brushSize"], Number(v))}
            />
            <Field
              label="Duración de la mancha (ms)"
              type="number"
              min={200}
              max={2000}
              step={20}
              value={home.inkReveal?.duration}
              onChange={(v) => set(["home", "inkReveal", "duration"], Number(v))}
            />
          </div>
          <p className="text-xs text-gray-500">
            Con «Imagen o vídeo» y nada elegido se usa la marca de agua. Un vídeo de fondo va siempre sin sonido y en bucle. En móvil el
            fondo se muestra fijo y tenue.
          </p>
        </div>
      );
    default:
      return null;
  }
}

export function HomePanel({ content, set }: PanelProps) {
  return (
    <MasterDetailList
      title="Hero"
      memoryKey="admin-hero"
      icon={HomeIcon}
      items={GROUPS}
      onChange={() => {}}
      selectOnly
      visibility={groupVisibility({ content, set })}
      getItemId={(item) => item.id}
      getItemLabel={(item) => item.label}
      emptyMessage="Sin grupos en Hero."
      renderItem={(group) => <GroupFields id={group.id} content={content} set={set} />}
    />
  );
}
