import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { RevealOnScroll } from "../RevealOnScroll";
import { SectionTitle } from "../ui/SectionTitle";
import { CertificateCard } from "../molecules/CertificateCard";
import { useContent } from "../../content/ContentContext";
import { resolveTheme } from "../../content/theme";

export const Certificates = () => {
  const { content } = useContent();
  const certs = content.certificates;
  const theme = resolveTheme(content.theme);
  const trackRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateArrows();
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [updateArrows, certs.items?.length]);

  const scrollBy = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const amount = Math.max(el.clientWidth * 0.85, 320);
    el.scrollBy({ left: dir * amount, behavior: "smooth" });
  };

  const isCarousel = certs.items.length > 2;

  /* Exactamente N tarjetas visibles sin recortar la siguiente */
  const VISIBLE = 3;
  const GAP = 12;
  const [cardW, setCardW] = useState(288);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || !isCarousel) return;
    const update = () => {
      const w = (el.clientWidth - GAP * (VISIBLE - 1)) / VISIBLE;
      if (w > 0) setCardW(w);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [isCarousel, certs.items?.length]);

  return (
    <section id="certificates" className="py-24 w-full">
      <RevealOnScroll>
        <div className="w-full">
          <div className="max-w-5xl mx-auto px-4">
            <SectionTitle iconName={certs.titleIcon} theme={theme}>
              {certs.title}
            </SectionTitle>
            <p
              className="text-center mb-8 max-w-2xl mx-auto leading-relaxed text-pretty"
              style={{ color: theme.projects.body }}
            >
              {certs.description}
            </p>
          </div>

          {!isCarousel ? (
            <div className="max-w-5xl mx-auto px-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch">
                {certs.items.map((cert) => (
                  <CertificateCard key={cert.id} {...cert} />
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-5xl mx-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollBy(-1)}
                disabled={!canPrev}
                aria-label="Certificados anteriores"
                className="shrink-0 w-10 h-10 grid place-items-center rounded-full border bg-black/70 text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                style={{ borderColor: theme.sectionTitle.to }}
              >
                <ChevronLeft aria-hidden="true" className="size-5" />
              </button>

              <div
                ref={trackRef}
                className="flex-1 min-w-0 overflow-x-auto overscroll-x-contain snap-x snap-mandatory scrollbar-none"
                tabIndex={0}
                aria-label="Carrusel de certificados"
              >
                {/*
                  safe center: centra cuando el grupo cabe; si desbordaba,
                  alinea al inicio para poder hacer scroll desde la izquierda.
                */}
                <div
                  className="flex min-w-full gap-3 pt-2 pb-4"
                  style={{ justifyContent: "safe center" }}
                >
                  {certs.items.map((cert) => (
                    <div
                      key={cert.id}
                      className="snap-start shrink-0 flex"
                      style={{ width: cardW }}
                    >
                      <div className="w-full flex">
                        <CertificateCard {...cert} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => scrollBy(1)}
                disabled={!canNext}
                aria-label="Certificados siguientes"
                className="shrink-0 w-10 h-10 grid place-items-center rounded-full border bg-black/70 text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                style={{ borderColor: theme.sectionTitle.to }}
              >
                <ChevronRight aria-hidden="true" className="size-5" />
              </button>
            </div>
          )}
        </div>
      </RevealOnScroll>
    </section>
  );
};
