import { useEffect } from "react";
import { ArrowRight, BriefcaseBusiness, Download } from "lucide-react";
import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import { useSiteContent, heroPaint, partsText, isBlockHidden, type Brand } from "../../../cms/application";
import { CtaLink } from "../molecules/CtaLink";
import { ProjectShowcase } from "../molecules/ProjectShowcase";
import { onSectionLinkClick } from "../navigate";
import { projectsWithCover } from "../../domain/featuredProjects";
import { documentLinkProps } from "../../domain/links";
import { hasTarget } from "../../domain/sectionOrder";
import { InkReveal } from "../../../shared/presentation/ui/InkReveal";
import { CONTAINER } from "../../../shared/presentation/ui/layout";
import { clampNumber } from "../../../shared/application/number";
import { FramedMedia } from "../../../shared/presentation/ui/FramedMedia";
import { readAvailability } from "../../../shared/application/availability";
import { readTyping } from "../../../shared/application/typing";
import { TypedHeading } from "../molecules/TypedHeading";
import { isVideoSrc, videoPoster, type MediaOptions } from "../../../shared/application/media";

/**
 * Capa que descubre la tinta: la imagen o el vídeo elegido en el panel (con su encuadre)
 * o, si no hay, la marca en patrón. Un vídeo usa la reproducción elegida en el panel,
 * pero nunca lleva controles: la capa queda detrás del contenido y no recibe clics.
 */
const HeroInkLayer = ({
  image,
  options = {},
  brand,
  colors,
}: {
  image: string;
  options?: MediaOptions;
  brand: Brand;
  colors: { from: string; to: string; accent: string };
}) => {
  if (image) {
    return (
      <div className="absolute inset-0 overflow-hidden">
        <FramedMedia
          media={{ src: image, frame: options.frame, video: options.video }}
          controls={false}
          alt=""
          loading="eager"
          draggable={false}
        />
      </div>
    );
  }
  const word = partsText(brand.parts);
  return (
    <div
      className="absolute -inset-x-24 inset-y-0 flex -rotate-6 flex-col justify-center gap-3 font-mono text-4xl font-bold whitespace-nowrap select-none md:text-6xl"
      style={{
        // Tenue, como una marca de agua: no debe competir con el texto del hero
        opacity: 0.6,
        backgroundImage: `linear-gradient(110deg, ${colors.from}, ${colors.to}, ${colors.accent})`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
      }}
    >
      {Array.from({ length: 9 }, (_, row) => (
        <span key={row} style={{ marginLeft: `${(row % 3) * -4}rem` }}>
          {Array(8).fill(word).join("  ")}
        </span>
      ))}
    </div>
  );
};

/** `ready`: ya pasó la pantalla de carga (empieza la escritura) */
export const Home = ({ ready = true }: { ready?: boolean }) => {
  const { content, theme, colorMode } = useSiteContent();
  const home = content.home;
  const t = theme.home;
  const PrimaryIcon = getIcon(home.ctaPrimary.icon);
  const PrimaryEnd = getIcon(home.ctaPrimary.endIcon);
  const SecondaryIcon = getIcon(home.ctaSecondary.icon);
  const cvHref = home.ctaSecondary.href?.trim();
  const availability = readAvailability(home.availability);
  const firstCover = isBlockHidden(content, "home.showcase")
    ? undefined
    : projectsWithCover(content.projects.items)[0]?.images[0]?.src;
  const hasShowcase = Boolean(firstCover);

  // La primera portada se descarga durante la pantalla de carga: al quitarse, ya se ve
  const firstStill = isVideoSrc(firstCover) ? videoPoster(firstCover) : firstCover;
  useEffect(() => {
    if (firstStill) new Image().src = firstStill;
  }, [firstStill]);

  return (
    <section id="home" className="relative isolate flex min-h-svh items-center pt-24 pb-16">
      {home.inkReveal?.enabled ? (
        <InkReveal
          maskColor={theme.page.background}
          brushSize={clampNumber(home.inkReveal.brushSize, 40, 300, 90)}
          duration={clampNumber(home.inkReveal.duration, 200, 2000, 560)}
          className="-z-10"
        >
          <HeroInkLayer
            image={
              home.inkReveal.layer === "image" ? home.inkReveal.image?.trim() : ""
            }
            options={home.inkReveal.imageOptions}
            brand={content.brand}
            colors={{
              from: t.greetingFrom,
              to: t.greetingTo,
              accent: theme.sectionTitle.from,
            }}
          />
        </InkReveal>
      ) : null}
      <div
        className={`${CONTAINER} grid grid-cols-1 items-center gap-12 ${
          hasShowcase ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14 xl:gap-20" : ""
        }`}
      >
        <div className="min-w-0">
          <TypedHeading
            className="mb-6 text-[clamp(2.75rem,5.4vw,5.5rem)] leading-[1.02] font-semibold tracking-[-0.045em]"
            typing={readTyping(home.typing)}
            active={ready}
            segments={home.title.map(({ text, color }) => ({ text, ...heroPaint(color, theme, colorMode) }))}
          />

          {availability ? (
            <ul
              className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] font-medium"
              style={{ color: theme.projects.title }}
            >
              <li className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: availability.color }}
                />
                {availability.text}
              </li>
              {availability.job ? (
                <li className="flex items-center gap-2">
                  <BriefcaseBusiness aria-hidden="true" className="size-4 shrink-0" style={{ color: t.paragraph }} />
                  <span>
                    <span className="sr-only">Cargo actual: </span>
                    {availability.job}
                  </span>
                </li>
              ) : null}
            </ul>
          ) : null}

          {home.paragraph ? (
            <p
              className="mb-9 max-w-[48ch] text-lg leading-relaxed text-pretty"
              style={{ color: t.paragraph }}
            >
              {home.paragraph}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-3">
            {home.ctaPrimary.label && hasTarget(content, home.ctaPrimary.href) ? (
              <CtaLink href={home.ctaPrimary.href} onClick={onSectionLinkClick} tokens={t.ctaPrimary}>
                {PrimaryIcon ? <PrimaryIcon aria-hidden="true" className="size-5" /> : null}
                {home.ctaPrimary.label}
                {PrimaryEnd ? (
                  <PrimaryEnd aria-hidden="true" className="size-4" />
                ) : (
                  <ArrowRight aria-hidden="true" className="size-4" />
                )}
              </CtaLink>
            ) : null}

            {/* CV: sin archivo ni enlace elegido en el panel no se muestra */}
            {cvHref ? (
              <CtaLink {...documentLinkProps(cvHref)} tokens={t.ctaSecondary}>
                {SecondaryIcon ? (
                  <SecondaryIcon aria-hidden="true" className="size-5" />
                ) : (
                  <Download aria-hidden="true" className="size-5" />
                )}
                {home.ctaSecondary.label}
              </CtaLink>
            ) : null}
          </div>
        </div>

        {/* Monta tras la pantalla de carga: su vídeo no compite con el arranque */}
        {hasShowcase && ready ? <ProjectShowcase className="min-w-0" /> : null}
      </div>
    </section>
  );
};
