// Grupos de skills de «Acerca de mí»: desplegables compactos, con icono, nombre,
// orden (arrastrar o flechas) y su lista de tecnologías dentro.
import { askConfirm } from "../../../shared/presentation/ui/confirm";
import { useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { EyeButton } from "../../../shared/presentation/ui/EyeButton";
import { withItemHidden } from "../../domain/visibility";
import { IconPicker } from "./IconPicker";
import { TechChips } from "./TechChips";
import { DragHandle } from "../atoms/DragHandle";
import { useReorder } from "../hooks/useReorder";
import { newSkillGroup } from "../../domain/skills";
import { inputCls } from "../../../shared/presentation/ui/formStyles";
import type { SkillGroup } from "../../domain/types";

export function SkillGroupsEditor({
  groups,
  onChange,
}: {
  groups: SkillGroup[];
  onChange: (next: SkillGroup[]) => void;
}) {
  const [openIds, setOpenIds] = useState(() => new Set<string>());
  /** Grupo recién creado: su nombre recibe el foco */
  const [focusId, setFocusId] = useState<string | null>(null);
  const { handleProps, rowProps, rowClass } = useReorder(groups, onChange);

  const toggle = (id: string) =>
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const patch = (index: number, value: Partial<SkillGroup>) =>
    onChange(groups.map((g, i) => (i === index ? { ...g, ...value } : g)));

  const add = () => {
    const group = newSkillGroup();
    onChange([...groups, group]);
    setOpenIds((prev) => new Set(prev).add(group.id));
    setFocusId(group.id);
  };

  const remove = async (index: number) => {
    const group = groups[index];
    if (!group) return;
    const count = group.items.length;
    const accepted = await askConfirm({
      title: `¿Eliminar el grupo «${group.label || "sin nombre"}»?`,
      message: `${
        count ? `Se borran también sus ${count} tecnología(s). ` : ""
      }Si solo quieres que no salga en la web, usa el ojo.`,
      confirmLabel: "Eliminar",
      tone: "danger",
    });
    if (!accepted) return;
    onChange(groups.filter((_, i) => i !== index));
  };

  const allOpen = groups.length > 0 && groups.every((g) => openIds.has(g.id));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-gray-400">
          Grupos de skills <span className="font-mono text-gray-600">{groups.length}</span>
        </span>
        {groups.length > 1 ? (
          <button
            type="button"
            onClick={() => setOpenIds(allOpen ? new Set() : new Set(groups.map((g) => g.id)))}
            className="rounded px-2 py-1 text-[11px] text-gray-400 hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            {allOpen ? "Contraer todos" : "Desplegar todos"}
          </button>
        ) : null}
      </div>

      {groups.map((group, i) => {
        const open = openIds.has(group.id);
        const name = group.label || `grupo ${i + 1}`;
        const bodyId = `skill-group-${group.id}`;
        return (
          <div
            key={group.id}
            {...rowProps(i)}
            className={`rounded-lg border border-white/10 bg-white/[0.03] transition-colors ${rowClass(i)}`}
          >
            <div className="flex items-center gap-2 p-2">
              <DragHandle {...handleProps(i, name)} />
              <IconPicker
                label={`Icono de ${name}`}
                value={group.icon}
                onChange={(icon) => patch(i, { icon })}
              />
              <input
                value={group.label}
                onChange={(e) => patch(i, { label: e.target.value })}
                placeholder="Nombre del grupo"
                aria-label={`Nombre del grupo ${i + 1}`}
                autoFocus={focusId === group.id}
                onFocus={() => focusId === group.id && setFocusId(null)}
                className={`${inputCls} min-w-0 flex-1 !py-1.5 font-semibold ${group.hidden ? "opacity-55" : ""}`}
              />
              <button
                type="button"
                onClick={() => toggle(group.id)}
                aria-expanded={open}
                aria-controls={bodyId}
                aria-label={`${open ? "Contraer" : "Desplegar"} ${name} (${group.items.length} tecnologías)`}
                className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded px-2 text-xs text-gray-400 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <span className="rounded-full bg-white/10 px-1.5 font-mono text-[10px] tabular-nums text-gray-300">
                  {group.items.length}
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
                />
              </button>
              <EyeButton
                name={name}
                hidden={Boolean(group.hidden)}
                onToggle={(hidden) => onChange(groups.map((g, j) => (j === i ? withItemHidden(g, hidden) : g)))}
                className="h-9 w-8"
              />
              <button
                type="button"
                onClick={() => remove(i)}
                aria-label={`Eliminar ${name}`}
                title="Eliminar grupo"
                className="grid min-h-9 w-8 shrink-0 place-items-center rounded text-gray-500 hover:bg-white/10 hover:text-red-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
              >
                <Trash2 aria-hidden="true" className="size-3.5" />
              </button>
            </div>
            {open ? (
              <div id={bodyId} className="border-t border-white/10 p-3">
                <TechChips
                  label="Tecnologías"
                  value={group.items}
                  onChange={(items) => patch(i, { items })}
                />
              </div>
            ) : null}
          </div>
        );
      })}

      {groups.length === 0 ? (
        <p className="text-xs text-gray-500">Sin grupos: en la web no se muestra la sección de skills.</p>
      ) : null}

      <button
        type="button"
        onClick={add}
        className="inline-flex min-h-9 items-center gap-1.5 rounded bg-blue-500/15 px-2.5 py-1.5 text-xs text-blue-300 transition-colors hover:bg-blue-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
      >
        <Plus aria-hidden="true" className="size-3.5" />
        Añadir skill
      </button>
    </div>
  );
}
