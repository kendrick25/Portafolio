import { ArrowRight, Mail } from "lucide-react";
import { RevealOnScroll } from "../../../shared/presentation/ui/RevealOnScroll";
import { getIcon } from "../../../shared/presentation/icons/IconRegistry";
import { useContent } from "../../../cms/application";
import { glowShadow } from "../../../shared/application/theme/styleHelpers";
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
          playToggle={false}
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

/** CTA del hero: colores normal/hover del tema (panel local → Tema → Inicio) vía variables CSS */
const CtaLink = ({ href, tokens, children }) => (
  <a
    href={href}
    className="relative inline-flex min-h-11 items-center gap-2 overflow-hidden rounded border px-6 py-3 font-medium transition-[transform,box-shadow,background-color,color] duration-150 [background-color:var(--cta-bg)] [color:var(--cta-text)] hover:-translate-y-0.5 hover:[background-color:var(--cta-hbg)] hover:[color:var(--cta-htext)] hover:[box-shadow:var(--cta-glow)] focus-visible:[background-color:var(--cta-hbg)] focus-visible:[color:var(--cta-htext)] focus-visible:outline-2 focus-visible:outline-offset-2 active:translate-y-0"
    style={{
      "--cta-bg": tokens.bg,
      "--cta-text": tokens.text,
      "--cta-hbg": tokens.hoverBg,
      "--cta-htext": tokens.hoverText || tokens.text,
      "--cta-glow": glowShadow(tokens.bg).boxShadow,
      borderColor: tokens.border,
    }}
  >
    {children}
  </a>
);

export const Home = () => {
  const { content, theme } = useContent();
  const home = content.home;
  const t = theme.home;
  const PrimaryIcon = getIcon(home.ctaPrimary.icon);
  const PrimaryEnd = getIcon(home.ctaPrimary.endIcon);
  const SecondaryIcon = getIcon(home.ctaSecondary.icon);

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

            <CtaLink href={home.ctaSecondary.href} tokens={t.ctaSecondary}>
              {SecondaryIcon ? (
                <SecondaryIcon aria-hidden="true" className="size-5" />
              ) : (
                <Mail aria-hidden="true" className="size-5" />
              )}
              {home.ctaSecondary.label}
            </CtaLink>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
};
