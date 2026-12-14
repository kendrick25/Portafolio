import { ArrowRight, Download } from "lucide-react";
import { RevealOnScroll } from "../../../shared/presentation/ui/RevealOnScroll";
import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import { useContent } from "../../../cms/application";
import { CtaLink } from "../molecules/CtaLink";
import { downloadLinkProps } from "../../domain/links";
import { InkReveal } from "../../../shared/presentation/ui/InkReveal";
import { CONTAINER } from "../../../shared/presentation/ui/layout";
import { clampNumber } from "../../../shared/application/number";
import { FramedMedia } from "../../../shared/presentation/ui/FramedMedia";
import { DEFAULT_VIDEO, readVideo } from "../../../shared/application/media";

/**
 * Capa que descubre la tinta: la imagen o el vídeo elegido en el panel (con su encuadre)
 * o, si no hay, la marca en patrón. Un vídeo de fondo siempre va silenciado, solo y en bucle.
 */
const HeroInkLayer = ({ image, options = {}, brand, colors }) => {
  if (image) {
    const { start, end } = readVideo(options);
    return (
      <div className="absolute inset-0 overflow-hidden">
        <FramedMedia
          media={{ src: image, frame: options.frame }}
          video={{ ...DEFAULT_VIDEO, start, end }}
          controls={false}
          alt=""
          loading="eager"
          draggable={false}
        />
      </div>
    );
  }
  const word = `${brand.prefix}${brand.middle}${brand.suffix}${brand.tag}`;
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

export const Home = () => {
  const { content, theme } = useContent();
  const home = content.home;
  const t = theme.home;
  const PrimaryIcon = getIcon(home.ctaPrimary.icon);
  const PrimaryEnd = getIcon(home.ctaPrimary.endIcon);
  const SecondaryIcon = getIcon(home.ctaSecondary.icon);
  const cvHref = home.ctaSecondary.href?.trim();

  return (
    <section
      id="home"
      className="min-h-screen flex items-center justify-center relative isolate"
    >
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
      <RevealOnScroll>
        <div className={`${CONTAINER} text-center z-10`}>
          <h1
            className="text-5xl md:text-7xl font-bold mb-6 bg-clip-text text-transparent leading-tight text-balance"
            style={{
              backgroundImage: `linear-gradient(to right, ${t.greetingFrom}, ${t.greetingTo})`,
            }}
          >
            <span
              style={{
                backgroundImage: `linear-gradient(to right, ${t.greetingFrom}, ${t.greetingTo})`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              {home.greeting}
            </span>
            <span
              style={{
                backgroundImage: `linear-gradient(to right, ${t.nameFrom}, ${t.nameTo})`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              {home.greetingSuffix}{" "}
            </span>
            <span
              style={{
                backgroundImage: `linear-gradient(to right, ${theme.sectionTitle.from}, ${theme.sectionTitle.to})`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              {home.name}
            </span>
          </h1>

          <p
            className="text-justify text-lg mb-8 leading-relaxed text-pretty"
            style={{ color: t.paragraph }}
          >
            {home.paragraph}
          </p>

          <div className="flex flex-wrap justify-center gap-4 sm:gap-8">
            <CtaLink href={home.ctaPrimary.href} tokens={t.ctaPrimary}>
              {PrimaryIcon ? (
                <PrimaryIcon aria-hidden="true" className="size-5" />
              ) : null}
              {home.ctaPrimary.label}
              {PrimaryEnd ? (
                <PrimaryEnd aria-hidden="true" className="size-4" />
              ) : (
                <ArrowRight aria-hidden="true" className="size-4" />
              )}
            </CtaLink>

            {/* Descargar CV: sin archivo ni enlace elegido en el panel no se muestra */}
            {cvHref ? (
              <CtaLink {...downloadLinkProps(cvHref)} tokens={t.ctaSecondary}>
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
      </RevealOnScroll>
    </section>
  );
};
