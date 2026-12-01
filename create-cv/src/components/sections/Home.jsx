import { ArrowRight, Mail } from "lucide-react";
import { RevealOnScroll } from "../RevealOnScroll";
import { getIcon } from "../../content/IconRegistry";
import { useContent } from "../../content/ContentContext";
import { resolveTheme } from "../../content/theme";
import { glowShadow } from "../../content/styleHelpers";

export const Home = () => {
  const { content } = useContent();
  const home = content.home;
  const theme = resolveTheme(content.theme);
  const t = theme.home;
  const PrimaryIcon = getIcon(home.ctaPrimary.icon);
  const PrimaryEnd = getIcon(home.ctaPrimary.endIcon);
  const SecondaryIcon = getIcon(home.ctaSecondary.icon);

  const ctaBase =
    "inline-flex items-center gap-2 py-3 px-6 rounded font-medium transition-[transform,box-shadow,background-color] duration-150 relative overflow-hidden hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 min-h-11 border";

  return (
    <section
      id="home"
      className="min-h-screen flex items-center justify-center relative"
    >
      <RevealOnScroll>
        <div className="text-center z-10 px-4">
          <h1
            className="px-2 max-w-5xl text-5xl md:text-7xl font-bold mb-6 bg-clip-text text-transparent leading-tight text-balance"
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
            className="px-6 text-justify text-lg mb-8 max-w-5xl mx-auto leading-relaxed text-pretty"
            style={{ color: t.paragraph }}
          >
            {home.paragraph}
          </p>

          <div className="flex flex-wrap justify-center gap-4 sm:gap-8">
            <a
              href={home.ctaPrimary.href}
              className={ctaBase}
              style={{
                backgroundColor: t.ctaPrimary.bg,
                color: t.ctaPrimary.text,
                borderColor: t.ctaPrimary.border,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = t.ctaPrimary.hoverBg;
                Object.assign(e.currentTarget.style, glowShadow(t.ctaPrimary.bg));
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = t.ctaPrimary.bg;
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              {PrimaryIcon ? (
                <PrimaryIcon aria-hidden="true" className="size-5" />
              ) : null}
              {home.ctaPrimary.label}
              {PrimaryEnd ? (
                <PrimaryEnd aria-hidden="true" className="size-4" />
              ) : (
                <ArrowRight aria-hidden="true" className="size-4" />
              )}
            </a>

            <a
              href={home.ctaSecondary.href}
              className={ctaBase}
              style={{
                backgroundColor: t.ctaSecondary.bg,
                color: t.ctaSecondary.text,
                borderColor: t.ctaSecondary.border,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  t.ctaSecondary.hoverBg;
                Object.assign(
                  e.currentTarget.style,
                  glowShadow(t.ctaSecondary.bg, 15, 0)
                );
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = t.ctaSecondary.bg;
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              {SecondaryIcon ? (
                <SecondaryIcon aria-hidden="true" className="size-5" />
              ) : (
                <Mail aria-hidden="true" className="size-5" />
              )}
              {home.ctaSecondary.label}
            </a>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
};
