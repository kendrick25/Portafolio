import { ExternalLink } from "lucide-react";
import { ImageGallery } from "../ui/ImageGallery";
import { SkillBadge } from "../ui/SkillBadge";
import { getIcon } from "../../content/IconRegistry";
import { useContent } from "../../content/ContentContext";
import { resolveTheme } from "../../content/theme";

export const CertificateCard = ({
  title,
  issuer,
  date,
  techs = [],
  images = [],
  href,
  icon = "Award",
}) => {
  const { content } = useContent();
  const theme = resolveTheme(content);
  const t = theme.certificates;
  const isExternal = Boolean(href && href.startsWith("http"));
  const CardIcon = getIcon(icon);

  return (
    <article
      className="relative z-0 hover:z-10 rounded-xl border overflow-hidden transition-[transform,border-color,box-shadow] duration-150 hover:-translate-y-1 flex flex-col h-full"
      style={{
        borderColor: t.cardBorder,
        backgroundColor: t.cardBg,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = t.hoverBorder;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = t.cardBorder;
      }}
    >
      <div className="w-full shrink-0">
        <ImageGallery images={images} label={title} flush />
      </div>

      {/* Cuerpo: mismo estilo que ProjectCard (p-6, ritmo compacto) */}
      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-start gap-3">
          <span
            className="mt-0.5 shrink-0 w-9 h-9 rounded-lg grid place-items-center"
            style={{ backgroundColor: t.iconBg, color: t.icon }}
          >
            {CardIcon ? (
              <CardIcon aria-hidden="true" className="size-5" />
            ) : null}
          </span>
          <div className="min-w-0 flex-1">
            <h3
              className="text-lg font-semibold tracking-tight leading-snug"
              style={{ color: t.title }}
            >
              {title}
            </h3>
            <p className="text-sm truncate" style={{ color: t.body }}>
              {issuer}
              {date ? ` Â· ${date}` : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-3 mb-4">
          {techs.map((tech, i) => {
            const t =
              typeof tech === "string" ? { name: tech, icon: "" } : tech;
            const key = t.name || i;
            return (
              <SkillBadge key={key} tone="green" theme={theme} tech={tech}>
                {t.name}
              </SkillBadge>
            );
          })}
        </div>

        <div className="flex justify-end mt-auto">
          {href ? (
            <a
              href={href}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              className="inline-flex items-center gap-1.5 min-h-11 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
              style={{ color: t.link }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = t.linkHover;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = t.link;
              }}
            >
              Ver certificado
              <ExternalLink aria-hidden="true" className="size-4" />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
};
