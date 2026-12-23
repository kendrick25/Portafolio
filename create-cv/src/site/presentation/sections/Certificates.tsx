import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import { RevealOnScroll } from "../../../shared/presentation/ui/RevealOnScroll";
import { SectionTitle } from "../../../shared/presentation/ui/SectionTitle";
import { CertificateCard } from "../molecules/CertificateCard";
import { useSiteContent } from "../../../cms/application";
import { scrollBehavior } from "../../../shared/presentation/hooks/scroll";
import { CONTAINER } from "../../../shared/presentation/ui/layout";
import type { Theme } from "../../../shared/application/theme/defaultTheme";
import type { GalleryCollection, GalleryItem } from "../../../shared/presentation/ui/ImageGallery";

const ArrowButton = ({
  label,
  icon: Icon,
  disabled,
  onClick,
  theme,
}: {
  label: string;
  icon: LucideIcon;
  disabled: boolean;
  onClick: () => void;
  theme: Theme;
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    className="grid size-11 place-items-center rounded-full border transition-[background-color,transform,opacity] duration-150 hover:bg-current/10 active:scale-95 disabled:pointer-events-none disabled:opacity-35"
    style={{ borderColor: theme.projects.hoverBorder, color: theme.page.text }}
  >
    <Icon aria-hidden="true" className="size-5" />
  </button>
);

export const Certificates = () => {
  const { content, theme } = useSiteContent();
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
            <SectionTitle
              iconName={certs.titleIcon}
              theme={theme}
              lead={certs.description}
              action={
                isCarousel ? (
                  <div className="flex gap-2">
                    <ArrowButton label="Certificados anteriores" icon={ChevronLeft} disabled={!canPrev} onClick={() => scrollBy(-1)} theme={theme} />
                    <ArrowButton label="Certificados siguientes" icon={ChevronRight} disabled={!canNext} onClick={() => scrollBy(1)} theme={theme} />
                  </div>
                ) : null
              }
            >
              {certs.title}
            </SectionTitle>
          </div>

          {!isCarousel ? (
            <div className={CONTAINER}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                {certs.items.map((cert, c) => (
                  <CertificateCard key={cert.id} {...cert} collection={collectionFor(c)} />
                ))}
              </div>
            </div>
          ) : (
            <div className={CONTAINER}>
              <div
                ref={trackRef}
                // En móvil llega al borde de la pantalla: se ve que hay más
                className="overflow-x-auto overscroll-x-contain snap-x snap-mandatory scrollbar-none max-sm:-mx-4 max-sm:scroll-px-4 max-sm:px-4"
                tabIndex={0}
                aria-label="Carrusel de certificados"
              >
                {/*
                  safe center: centra cuando el grupo cabe; si desbordaba,
                  alinea al inicio para poder hacer scroll desde la izquierda.
                */}
                <div
                  className="flex min-w-full gap-4 pb-2"
                  style={{ justifyContent: "safe center" }}
                >
                  {/*
                    Visibles por breakpoint (1 / 2 / 3); gap-4 = 1rem. En móvil asoma la siguiente.
                    min-w-0: ancho fijo aunque el texto (emisor · fecha, sin salto) sea largo.
                  */}
                  {certs.items.map((cert, c) => (
                    <div
                      key={cert.id}
                      className="snap-start shrink-0 min-w-0 flex basis-[88%] sm:basis-[calc((100%_-_1rem)/2)] lg:basis-[calc((100%_-_2rem)/3)]"
                    >
                      <div className="w-full min-w-0 flex">
                        <CertificateCard {...cert} collection={collectionFor(c)} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </RevealOnScroll>
    </section>
  );
};
