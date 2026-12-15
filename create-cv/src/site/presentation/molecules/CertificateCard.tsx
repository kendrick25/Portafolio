import { ExternalLink } from "lucide-react";
import { CardLink, MediaCard } from "./MediaCard";
import { SkillBadgeList } from "../../../shared/presentation/ui/SkillBadge";
import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import { useContent } from "../../../cms/application";
import { formatDate, isIsoDate } from "../../../shared/application/date";
import type { GalleryCollection } from "../../../shared/presentation/ui/ImageGallery";
import type { Certificate } from "../../../cms/domain/types";

type CertificateCardProps = Pick<Certificate, "title"> &
  Partial<Omit<Certificate, "id" | "title">> & { collection?: GalleryCollection };

export const CertificateCard = ({
  title,
  issuer,
  date,
  techs = [],
  images = [],
  href,
  icon = "Award",
  collection,
}: CertificateCardProps) => {
  const { theme } = useContent();
  const t = theme.certificates;
  const CardIcon = getIcon(icon);

  return (
    <MediaCard
      tokens={t}
      title={title}
      images={images}
      collection={collection}
      className="h-full w-full min-w-0"
    >
      <div className="flex items-start gap-3">
        <span
          className="mt-0.5 shrink-0 w-9 h-9 rounded-lg grid place-items-center"
          style={{ backgroundColor: t.iconBg, color: t.icon }}
        >
          {CardIcon ? <CardIcon aria-hidden="true" className="size-5" /> : null}
        </span>
        <div className="min-w-0 flex-1">
          <h3
            className="text-lg font-semibold tracking-tight leading-snug"
            style={{ color: t.title }}
          >
            {title}
          </h3>
          <p className="text-sm break-words" style={{ color: t.body }}>
            {issuer}
            {date ? (
              <>
                {" · "}
                {isIsoDate(date) ? <time dateTime={date}>{formatDate(date)}</time> : date}
              </>
            ) : null}
          </p>
        </div>
      </div>

      <SkillBadgeList
        techs={techs}
        tone="green"
        theme={theme}
        className="flex flex-wrap gap-2 mt-3 mb-4"
      />

      {href ? (
        <div className="flex justify-end mt-auto">
          <CardLink href={href} tokens={t} icon={ExternalLink} className="text-sm">
            Ver certificado
          </CardLink>
        </div>
      ) : null}
    </MediaCard>
  );
};
