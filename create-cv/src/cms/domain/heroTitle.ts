import { colorPaint, joinParts, type PartPaint } from "./textParts";
import type { HomeContent } from "./types";

/** Color del saludo en el tema; sin color, un trozo lleva el del nombre */
export const HERO_GREETING = "greeting";

/** Formato antiguo: saludo, su puntuación y el nombre en campos separados */
interface LegacyTitle {
  greeting?: string;
  greetingSuffix?: string;
  name?: string;
}

/** Hero con el título en trozos; si trae los campos antiguos, mandan y se convierten */
export function withHeroTitle(home: HomeContent & LegacyTitle): HomeContent {
  const { greeting, greetingSuffix, name, ...rest } = home;
  if (greeting === undefined && greetingSuffix === undefined && name === undefined) return home;
  return {
    ...rest,
    title: joinParts([
      { text: `${greeting ?? ""}${greetingSuffix ?? ""} `.trimStart(), color: HERO_GREETING },
      { text: name ?? "" },
    ]),
  };
}

export const heroPaint: PartPaint = (color, theme, mode) => {
  const { greetingFrom, greetingTo, nameFrom, nameTo } = theme.home;
  if (!color) return { from: nameFrom, to: nameTo };
  if (color === HERO_GREETING) return { from: greetingFrom, to: greetingTo };
  return colorPaint(color, theme, mode);
};
