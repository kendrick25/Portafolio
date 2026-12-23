import { useEffect, useMemo, useRef, useState } from "react";
import { RESUME_FONT, RESUME_PAGE, buildResumeHtml, type Resume } from "../../domain/resume";
import { Slider } from "../molecules/Slider";
import regularFont from "../../../../server/fonts/Carlito-Regular.ttf";
import boldFont from "../../../../server/fonts/Carlito-Bold.ttf";
import type { Patch } from "../resumeUi";

const FONT_CSS = [
  [regularFont, 400],
  [boldFont, 700],
]
  .map(([url, weight]) => `@font-face{font-family:Carlito;font-weight:${weight};src:url("${url}")}`)
  .join("");

export function ResumePreview({ resume, patch }: { resume: Resume; patch: Patch }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [scale, setScale] = useState(0);
  const [height, setHeight] = useState(RESUME_PAGE.height);
  const html = useMemo(() => buildResumeHtml(resume, FONT_CSS), [resume]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(() => setScale(Math.min(1, box.clientWidth / RESUME_PAGE.width)));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const measure = async () => {
    const doc = frameRef.current?.contentDocument;
    if (!doc?.body) return;
    await doc.fonts.ready;
    setHeight(doc.body.getBoundingClientRect().height);
  };

  const pages = Math.max(1, Math.ceil((height - RESUME_PAGE.marginY - 1) / (RESUME_PAGE.height - RESUME_PAGE.marginY)));
  const shown = Math.max(height, RESUME_PAGE.height);
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
        <Slider
          label="Tamaño del texto"
          value={resume.fontSize ?? RESUME_FONT.default}
          min={RESUME_FONT.min}
          max={RESUME_FONT.max}
          step={0.1}
          format={(v) => `${v.toFixed(1)} pt`}
          onChange={(fontSize) => patch({ fontSize })}
        />
        <p className={`mt-3 text-xs ${pages > 1 ? "text-amber-300" : "text-gray-400"}`}>
          {pages > 1
            ? `Ocupa unas ${pages} páginas. Para que quepa en una, baja el tamaño o acorta textos.`
            : "Cabe en una página tamaño carta."}
        </p>
      </div>
      <div ref={boxRef}>
        <div
          className="mx-auto overflow-hidden rounded-lg bg-white"
          style={{ width: RESUME_PAGE.width * scale, height: shown * scale }}
        >
          <iframe
            ref={frameRef}
            title="Vista previa del currículum"
            srcDoc={html}
            sandbox="allow-same-origin"
            tabIndex={-1}
            onLoad={measure}
            className="pointer-events-none origin-top-left border-0"
            style={{ width: RESUME_PAGE.width, height: shown, transform: `scale(${scale})` }}
          />
        </div>
      </div>
    </div>
  );
}
