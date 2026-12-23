import { brandPaint } from "../../domain/brand";
import type { Content, TextPart } from "../../domain/types";
import { ColorTextEditor, type ThemeColor } from "./ColorTextEditor";

const THEME_COLORS: ThemeColor[] = [{ label: "Texto", color: undefined }];

export function BrandEditor({
  parts,
  theme,
  onChange,
}: {
  parts: TextPart[];
  theme: Content["theme"];
  onChange: (parts: TextPart[]) => void;
}) {
  return (
    <ColorTextEditor
      label="Texto de la marca"
      parts={parts}
      theme={theme}
      themeColors={THEME_COLORS}
      paint={brandPaint}
      fontClass="font-mono font-bold"
      onChange={onChange}
    />
  );
}
