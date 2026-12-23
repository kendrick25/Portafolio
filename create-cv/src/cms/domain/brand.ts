import { ACCENT, ACCENT_2, colorPaint, joinParts, partsText, solid, type PartPaint } from "./textParts";
import type { Brand } from "./types";

/** Formato antiguo: cuatro textos fijos cuyo color estaba en `theme.brand` */
interface LegacyBrand {
  prefix?: string;
  middle?: string;
  suffix?: string;
  tag?: string;
}

const LEGACY_KEYS = ["prefix", "middle", "suffix", "tag"] as const;

const isLegacy = (brand: object): brand is LegacyBrand => LEGACY_KEYS.some((key) => key in brand);

/** Marca en trozos, venga en el formato actual o en el antiguo (que manda si están los dos) */
export function toBrand(brand: Brand | LegacyBrand, themeBrand?: { suffix?: string; tag?: string }): Brand {
  if (!isLegacy(brand)) return brand as Brand;
  const { prefix = "", middle = "", suffix = "", tag = "" } = brand;
  const tagColor = themeBrand?.tag && themeBrand.tag !== themeBrand.suffix ? themeBrand.tag : ACCENT_2;
  return {
    parts: joinParts([
      { text: prefix },
      { text: middle, color: ACCENT },
      { text: suffix, color: ACCENT_2 },
      { text: tag, color: tagColor },
    ]),
  };
}

/** Nombre para buscadores: sin los adornos sueltos («MailTo.Code </>» → «MailTo.Code») */
export const brandName = (brand: Brand): string =>
  partsText(brand.parts)
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word))
    .join(" ");

/** Sin color, un trozo lleva el del texto de la página */
export const brandPaint: PartPaint = (color, theme, mode) =>
  color ? colorPaint(color, theme, mode) : solid(theme.page.text);
