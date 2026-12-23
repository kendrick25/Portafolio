// SEO: lo que leen los buscadores y las redes al compartir
import { AdminSection } from "../molecules/AdminSection";
import { Field } from "../molecules/Field";
import { TextArea } from "../molecules/TextArea";
import { MediaField } from "../organisms/MediaField";
import type { PanelProps } from "../contentProps";

export function SeoPanel({ content, set }: PanelProps) {
  return (
    <AdminSection title="Buscadores y enlaces compartidos">
      <Field
        label="Título"
        value={content.meta.title}
        onChange={(v) => set(["meta", "title"], v)}
      />
      <TextArea
        label="Descripción"
        value={content.meta.description}
        onChange={(v) => set(["meta", "description"], v)}
      />
      <MediaField
        label="Icono de pestaña (favicon)"
        folder="favicon"
        kind="image"
        placeholder="/favicon.ico, /images/favicon.svg o https://…"
        value={content.meta.favicon || ""}
        onChange={(v) => set(["meta", "favicon"], v)}
      />
      <Field
        label="Autor (SEO)"
        value={content.meta.author || ""}
        onChange={(v) => set(["meta", "author"], v)}
      />
      <Field
        label="URL pública del sitio (https://…)"
        value={content.meta.siteUrl || ""}
        onChange={(v) => set(["meta", "siteUrl"], v)}
      />
      <Field
        label="Imagen para compartir (og:image, 1200×630)"
        value={content.meta.image || ""}
        placeholder="/images/favicon/og.png o https://…"
        onChange={(v) => set(["meta", "image"], v)}
      />
    </AdminSection>
  );
}
