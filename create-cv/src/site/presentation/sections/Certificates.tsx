import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { RevealOnScroll } from "../../../shared/presentation/ui/RevealOnScroll";
import { SectionTitle } from "../../../shared/presentation/ui/SectionTitle";
import { CertificateCard } from "../molecules/CertificateCard";
import { useContent } from "../../../cms/application";
import { scrollBehavior } from "../../../shared/presentation/hooks/scroll";
import { CONTAINER } from "../../../shared/presentation/ui/layout";
import type { GalleryCollection, GalleryItem } from "../../../shared/presentation/ui/ImageGallery";

export const Certificates = () => {
  const { content, theme } = useContent();
  const certs = content.certificates;
  const trackRef = useRef<HTMLDivElement>(null);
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

  const scrollBy = (dir: number) => {
    const el = trackRef.current;
    if (!el) return;
    const amount = Math.max(el.clientWidth * 0.85, 320);
    el.scrollBy({ left: dir * amount, behavior: scrollBehavior() });
  };

  const isCarousel = certs.items.length > 2;

  /*
    Pantalla completa: recorre las imágenes de todos los certificados (título como
    pie). Al cerrar, el carrusel muestra la tarjeta del último visto.
  */
  const lightbox = useMemo(() => {
    const items: GalleryItem[] = [];
    const offsets: number[] = [];
    const owners: number[] = [];
    certs.items.forEach((cert, c) => {
      offsets.push(items.length);
      for (const img of cert.images || []) {
        items.push({ ...img, caption: cert.title });
        owners.push(c);
      }
    });
    return { items, offsets, owners };
  }, [certs.items]);

  const revealCert = useCallback(
    (i: number) => {
      const track = trackRef.current;
      const row = track?.firstElementChild as HTMLElement | null | undefined;
      const owner = lightbox.owners[i];
      const slot = owner === undefined ? undefined : (row?.children[owner] as HTMLElement | undefined);
      if (!slot || !track || !row) return;
      const left = slot.offsetLeft - row.offsetLeft;
      if (left < track.scrollLeft || left + slot.offsetWidth > track.scrollLeft + track.clientWidth) {
        track.scrollTo({ left, behavior: scrollBehavior() });
      }
    },
    [lightbox.owners]
  );

  const collectionFor = (c: number): GalleryCollection => ({
    items: lightbox.items,
    offset: lightbox.offsets[c] ?? 0,
    onClose: isCarousel ? revealCert : undefined,
  });

  return (
    <section id="certificates" className="py-24 w-full">
      <RevealOnScroll>
        <div className="w-full">
          <div className={CONTAINER}>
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
            <div className={CONTAINER}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch">
                {certs.items.map((cert, c) => (
                  <CertificateCard key={cert.id} {...cert} collection={collectionFor(c)} />
                ))}
              </div>
            </div>
          ) : (
            <div className={`${CONTAINER} flex items-center gap-2`}>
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
                  {/*
                    Visibles por breakpoint (1 / 2 / 3) sin recortar la siguiente; gap-3 = 0.75rem.
                    min-w-0: ancho fijo aunque el texto (emisor · fecha, sin salto) sea largo.
                  */}
                  {certs.items.map((cert, c) => (
                    <div
                      key={cert.id}
                      className="snap-start shrink-0 min-w-0 flex basis-full sm:basis-[calc((100%_-_0.75rem)/2)] lg:basis-[calc((100%_-_1.5rem)/3)]"
                    >
                      <div className="w-full min-w-0 flex">
                        <CertificateCard {...cert} collection={collectionFor(c)} />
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
