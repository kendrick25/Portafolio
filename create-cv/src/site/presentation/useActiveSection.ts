import { useState } from "react";
import { usePageScrollFrame } from "../../shared/presentation/hooks/scroll";

/**
 * Scrollspy: `href` (#id) de la sección que cruza el centro del viewport.
 * "" mientras no se ha llegado a ninguna (hero).
 */
export function useActiveSection(hrefs: string[]): string {
  const [active, setActive] = useState("");

  usePageScrollFrame(() => {
    const middle = window.innerHeight * 0.5;
    let current = "";
    for (const href of hrefs) {
      const el = document.getElementById(href.slice(1));
      if (el && el.getBoundingClientRect().top <= middle) current = href;
    }
    setActive(current);
  });

  return active;
}
