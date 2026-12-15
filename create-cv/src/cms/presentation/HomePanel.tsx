// Tab Home: grupos fijos en MasterDetailList (Textos, CTAs, Fondo)
import { Home as HomeIcon } from "lucide-react";
import { MasterDetailList } from "../../shared/presentation/ui/MasterDetailList";
import { CheckField, Field, IconPicker, Slider, TextArea, type PanelProps, type SetPath } from "./fields";
import type { HomeContent } from "../domain/types";
import { readTyping, TYPING_SPEED, typingDuration } from "../../shared/application/typing";
import { MediaField } from "./MediaField";

const GROUPS = [
  { id: "textos", label: "Textos" },
  { id: "ctaPrimary", label: "CTA primario" },
  { id: "ctaSecondary", label: "Botón CV" },
  { id: "images", label: "Fondo" },
];

const LAYERS = [
  { id: "watermark", label: "Marca de agua", hint: "Patrón con el nombre de la marca" },
  { id: "image", label: "Imagen o vídeo", hint: "De la biblioteca, por URL o subido" },
];

/** Velocidad de escritura: el deslizador va de lenta (izq.) a rápida (der.) */
function TypingFields({ home, set }: { home: HomeContent; set: SetPath }) {
  const typing = readTyping(home.typing);
  const { min, max, step } = TYPING_SPEED;
  const text = `${home.greeting}${home.greetingSuffix} ${home.name}`;
  const seconds = (typingDuration(text, typing.speed) / 1000).toFixed(1);
  return (
    <div className="grid gap-3 rounded-lg border border-white/10 bg-white/[0.02] p-3">
      <CheckField
        label="Animación de escritura"
        hint="El saludo y el nombre se escriben letra a letra al abrir la página."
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
        <div className="grid gap-3">
          <Field
            label="Saludo"
            value={home.greeting}
            onChange={(v) => set(["home", "greeting"], v)}
          />
          <Field
            label="Sufijo saludo"
            value={home.greetingSuffix}
            onChange={(v) => set(["home", "greetingSuffix"], v)}
          />
          <Field
            label="Nombre"
            value={home.name}
            onChange={(v) => set(["home", "name"], v)}
          />
          <TypingFields home={home} set={set} />
          <TextArea
            label="Párrafo"
            value={home.paragraph}
            onChange={(v) => set(["home", "paragraph"], v)}
            rows={4}
          />
        </div>
      );
    case "ctaPrimary":
      return (
        <div className="grid gap-3">
          <Field
            label="Label"
            value={home.ctaPrimary.label}
            onChange={(v) => set(["home", "ctaPrimary", "label"], v)}
          />
          <Field
            label="Href"
            value={home.ctaPrimary.href}
            onChange={(v) => set(["home", "ctaPrimary", "href"], v)}
          />
          <IconPicker
            label="Icono"
            value={home.ctaPrimary.icon}
            onChange={(v) => set(["home", "ctaPrimary", "icon"], v)}
          />
          <IconPicker
            label="Icono final"
            value={home.ctaPrimary.endIcon}
            onChange={(v) => set(["home", "ctaPrimary", "endIcon"], v)}
          />
        </div>
      );
    case "ctaSecondary":
      return (
        <div className="grid gap-3">
          <Field
            label="Label"
            value={home.ctaSecondary.label}
            onChange={(v) => set(["home", "ctaSecondary", "label"], v)}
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
            Un archivo propio se descarga al pulsar el botón; un enlace externo (Drive, LinkedIn…)
            se abre en otra pestaña. Sin CV, el botón no se muestra.
          </p>
          <IconPicker
            label="Icono"
            value={home.ctaSecondary.icon}
            onChange={(v) => set(["home", "ctaSecondary", "icon"], v)}
          />
        </div>
      );
    case "images":
      return (
        <div className="grid gap-4">
          <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(home.inkReveal?.enabled)}
              onChange={(e) =>
                set(["home", "inkReveal", "enabled"], e.target.checked)
              }
              className="size-3.5 accent-cyan-400"
            />
            Revelar el fondo con el cursor (efecto tinta)
          </label>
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
      title="Home"
      icon={HomeIcon}
      items={GROUPS}
      onChange={() => {}}
      selectOnly
      getItemId={(item) => item.id}
      getItemLabel={(item) => item.label}
      emptyMessage="Sin grupos en Home."
      renderItem={(group) => (
        <div>
          <h4 className="text-sm font-semibold text-cyan-200 mb-3 tracking-tight">
            {group.label}
          </h4>
          <GroupFields id={group.id} content={content} set={set} />
        </div>
      )}
    />
  );
}
