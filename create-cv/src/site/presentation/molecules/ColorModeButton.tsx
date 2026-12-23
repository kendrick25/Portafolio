import { Moon, Sun } from "lucide-react";
import { useSiteContent } from "../../../cms/application";

/** Cambia entre modo claro y oscuro */
export const ColorModeButton = () => {
  const { colorMode, toggleColorMode, theme } = useSiteContent();
  const isLight = colorMode === "light";
  const Icon = isLight ? Moon : Sun;
  return (
    <button
      type="button"
      onClick={toggleColorMode}
      aria-label={isLight ? "Cambiar a modo oscuro" : "Cambiar a modo claro"}
      title={isLight ? "Modo oscuro" : "Modo claro"}
      className="w-11 h-11 grid place-items-center rounded-full transition-colors hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{ color: theme.page.text }}
    >
      <Icon aria-hidden="true" className="size-5" />
    </button>
  );
};
