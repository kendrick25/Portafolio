// Tab Home: grupos fijos en MasterDetailList (Textos, CTAs, Imágenes)
import { Home as HomeIcon } from "lucide-react";
import { MasterDetailList } from "../../shared/presentation/ui/MasterDetailList";
import { Field, IconPicker, TextArea } from "./fields";
import { ImageManager } from "./ImageManager";

const GROUPS = [
  { id: "textos", label: "Textos" },
  { id: "ctaPrimary", label: "CTA primario" },
  { id: "ctaSecondary", label: "CTA secundario" },
  { id: "images", label: "Imágenes" },
];

function GroupFields({ id, content, set }) {
  const home = content.home;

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
          <Field
            label="Href"
            value={home.ctaSecondary.href}
            onChange={(v) => set(["home", "ctaSecondary", "href"], v)}
          />
          <IconPicker
            label="Icono"
            value={home.ctaSecondary.icon}
            onChange={(v) => set(["home", "ctaSecondary", "icon"], v)}
          />
        </div>
      );
    case "images":
      return (
        <ImageManager
          label="Imágenes de fondo / hero"
          folder="projects"
          images={home.backgroundImages || []}
          onChange={(v) => set(["home", "backgroundImages"], v)}
        />
      );
    default:
      return null;
  }
}

export function HomePanel({ content, set }) {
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
