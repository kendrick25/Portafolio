import { useRef, useState } from "react";
import { ImageUp } from "lucide-react";
import type { Resume } from "../../domain/resume";
import { CheckField } from "../molecules/CheckField";
import { btn, type Patch } from "../resumeUi";

/** Recorta la foto a 5:6 y la reduce: va dentro del PDF y de los datos */
async function readPhoto(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  const width = Math.min(image.width, (image.height * 5) / 6);
  const height = (width * 6) / 5;
  const canvas = document.createElement("canvas");
  canvas.width = 500;
  canvas.height = 600;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 500, 600);
  ctx.drawImage(image, (image.width - width) / 2, (image.height - height) / 2, width, height, 0, 0, 500, 600);
  return canvas.toDataURL("image/jpeg", 0.88);
}

export function ResumePhotoField({ resume, patch }: { resume: Resume; patch: Patch }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  return (
    <div className="flex items-center gap-4">
      {resume.photo ? (
        <img src={resume.photo} alt="Foto del currículum" className="h-24 w-20 shrink-0 rounded-lg object-cover" />
      ) : null}
      <div className="grid gap-2">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => inputRef.current?.click()} className={btn}>
            <ImageUp aria-hidden="true" className="size-3.5" />
            {resume.photo ? "Cambiar foto" : "Subir foto"}
          </button>
          {resume.photo ? (
            <button type="button" onClick={() => patch({ photo: "" })} className={btn}>
              Quitar
            </button>
          ) : null}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          aria-label="Foto del currículum"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            try {
              patch({ photo: await readPhoto(file), showPhoto: true });
              setError("");
            } catch {
              setError("No se pudo leer esa imagen.");
            }
          }}
        />
        {error ? <p role="alert" className="text-xs text-red-300">{error}</p> : null}
        <CheckField
          label="Mostrar la foto"
          hint="Se recorta al centro."
          checked={resume.showPhoto !== false}
          onChange={(showPhoto) => patch({ showPhoto })}
        />
      </div>
    </div>
  );
}
