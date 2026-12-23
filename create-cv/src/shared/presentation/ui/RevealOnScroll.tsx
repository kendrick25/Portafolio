import { useEffect, useRef, type ReactNode } from "react";

export const RevealOnScroll = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          node.classList.add("visible");
          observer.unobserve(node);
        }
      },
      // Umbral 0: en móvil hay secciones de varias pantallas y un % de su alto no llegaría a verse
      { threshold: 0, rootMargin: "0px 0px -80px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="reveal">
      {children}
    </div>
  );
};
