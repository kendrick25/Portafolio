import { ClipboardPaste, Loader2, Upload } from "lucide-react";
import { KINDS, MAX_UPLOAD_MB, type MediaKind } from "../mediaKinds";

/** Pestaña «Subir» del selector de medios: arrastrar, pegar o elegir */
export function MediaUploadZone({
  kind,
  folder,
  dragging,
  isUploading,
  onFile,
  onPaste,
}: {
  kind: MediaKind;
  folder: string;
  dragging: boolean;
  isUploading: boolean;
  onFile: (file: File | undefined) => void;
  onPaste: () => void;
}) {
  const { accept, noun, formats } = KINDS[kind];
  return (
    <div
      className={`py-10 px-4 flex flex-col items-center gap-4 text-center rounded-xl border-2 border-dashed transition-colors ${
        dragging
          ? "border-cyan-400 bg-cyan-500/10"
          : "border-white/15 bg-white/[0.02]"
      }`}
    >
      <div className="w-14 h-14 rounded-full bg-cyan-500/15 border border-dashed border-cyan-500/40 grid place-items-center text-cyan-300">
        {isUploading ? (
          <Loader2 aria-hidden="true" className="size-7 animate-spin" />
        ) : (
          <Upload aria-hidden="true" className="size-7" />
        )}
      </div>
      <div>
        <p className="font-semibold text-sm">
          {dragging
            ? "Suelta el archivo para subirlo"
            : `Arrastra, pega o selecciona una ${noun}`}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          Pega con{" "}
          <kbd className="rounded border border-white/15 bg-white/5 px-1 font-mono text-[10px] text-gray-300">
            Ctrl
          </kbd>
          +
          <kbd className="rounded border border-white/15 bg-white/5 px-1 font-mono text-[10px] text-gray-300">
            V
          </kbd>{" "}
          una captura o una imagen copiada
        </p>
        <p className="text-xs text-gray-500 mt-1">
          {formats} · máx. {MAX_UPLOAD_MB} MB · se guarda en{" "}
          <code className="text-gray-400">public/images/{folder}/</code>
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
      <button
        type="button"
        onClick={onPaste}
        disabled={isUploading}
        className="inline-flex items-center gap-2 text-sm px-5 py-3 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-gray-100 min-h-11 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
      >
        <ClipboardPaste aria-hidden="true" className="size-4 text-cyan-300" />
        Pegar del portapapeles
      </button>
      <label className="inline-flex items-center gap-2 text-sm px-5 py-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white min-h-11 cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-cyan-300">
        {isUploading ? (
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
        ) : (
          <Upload aria-hidden="true" className="size-4" />
        )}
        {isUploading ? "Subiendo…" : "Elegir archivo"}
        <input
          type="file"
          accept={accept}
          className="sr-only"
          disabled={isUploading}
          onChange={(e) => {
            onFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      </div>
    </div>
  );
}
