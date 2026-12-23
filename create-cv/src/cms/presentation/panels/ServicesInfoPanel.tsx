// Servicios › Información: lista propia (no incluido · proceso · condiciones)
import { Info } from "lucide-react";
import { MasterDetailList } from "../../../shared/presentation/ui/MasterDetailList";
import type { PanelProps, SetPath } from "../contentProps";
import { Field } from "../molecules/Field";
import { TextArea } from "../molecules/TextArea";
import { ListEditor } from "../organisms/ListEditor";
import { blockVisibility } from "../visibility";
import { pointText, withItemHidden, withPointHidden, withPointText } from "../../domain/visibility";
import { SERVICE_INFO_GROUPS } from "../../domain/servicesInfo";
import type { Point, ServicesContent } from "../../domain/types";

/** Lista de textos largos (un TextArea por punto) */
function TextList({
  label,
  items,
  onChange,
  addLabel,
  emptyMessage,
}: {
  label: string;
  items: Point[] | undefined;
  onChange: (next: Point[]) => void;
  addLabel: string;
  emptyMessage: string;
}) {
  return (
    <ListEditor
      label={label}
      items={items || []}
      onChange={onChange}
      createItem={(): Point => ""}
      addLabel={addLabel}
      emptyMessage={emptyMessage}
      setHidden={withPointHidden}
      itemLabel={(point) => pointText(point) || "Nuevo punto"}
      renderItem={(point, _, patch) => (
        <TextArea
          label="Texto"
          rows={2}
          value={pointText(point)}
          onChange={(text) => patch(withPointText(point, text))}
        />
      )}
    />
  );
}

type InfoGroupId = (typeof SERVICE_INFO_GROUPS)[number]["id"];

function InfoFields({ id, services, set }: { id: InfoGroupId; services: ServicesContent; set: SetPath }) {
  // Cada grupo tiene su forma: el switch de abajo lee los campos del suyo
  const info: Partial<ServicesContent["notIncluded"] & ServicesContent["process"] & ServicesContent["conditions"]> =
    services[id] || {};
  const setInfo = (key: string, value: unknown) => set(["services", id, key], value);

  switch (id) {
    case "notIncluded":
      return (
        <div className="grid grid-cols-1 gap-4">
          <Field
            label="Título"
            value={info.title}
            onChange={(v) => setInfo("title", v)}
          />
          <TextArea
            label="Descripción"
            rows={2}
            value={info.description}
            onChange={(v) => setInfo("description", v)}
          />
          <TextList
            label="Puntos no incluidos"
            items={info.items}
            onChange={(v) => setInfo("items", v)}
            addLabel="Añadir punto"
            emptyMessage="Sin puntos. Añade el primero."
          />
        </div>
      );
    case "process":
      return (
        <div className="grid grid-cols-1 gap-4">
          <Field
            label="Título"
            value={info.title}
            onChange={(v) => setInfo("title", v)}
          />
          <ListEditor
            label="Pasos"
            items={info.steps || []}
            // n = posición: se recalcula al ordenar, añadir o borrar
            onChange={(steps) =>
              setInfo(
                "steps",
                steps.map((step, i) => ({ ...step, n: i + 1 }))
              )
            }
            setHidden={withItemHidden}
            createItem={() => ({ title: "", text: "" })}
            addLabel="Añadir paso"
            emptyMessage="Sin pasos. Añade el primero."
            itemLabel={(step) => step.title || "Nuevo paso"}
            renderItem={(step, _, patch) => (
              <div className="grid gap-2">
                <Field
                  label="Título"
                  value={step.title}
                  onChange={(v) => patch({ ...step, title: v })}
                />
                <TextArea
                  label="Texto"
                  rows={2}
                  value={step.text}
                  onChange={(v) => patch({ ...step, text: v })}
                />
              </div>
            )}
          />
        </div>
      );
    case "conditions":
      return (
        <div className="grid grid-cols-1 gap-4">
          <Field
            label="Título"
            value={info.title}
            onChange={(v) => setInfo("title", v)}
          />
          <TextList
            label="Condiciones generales"
            items={info.general}
            onChange={(v) => setInfo("general", v)}
            addLabel="Añadir condición"
            emptyMessage="Sin condiciones generales."
          />
          <ListEditor
            label="Por servicio"
            items={info.byService || []}
            onChange={(v) => setInfo("byService", v)}
            setHidden={withItemHidden}
            createItem={() => ({ service: "", text: "" })}
            addLabel="Añadir servicio"
            emptyMessage="Sin condiciones por servicio."
            itemLabel={(c) => c.service || "Nuevo servicio"}
            renderItem={(c, _, patch) => (
              <div className="grid gap-2">
                <Field
                  label="Servicio"
                  value={c.service}
                  onChange={(v) => patch({ ...c, service: v })}
                />
                <TextArea
                  label="Condición"
                  rows={2}
                  value={c.text}
                  onChange={(v) => patch({ ...c, text: v })}
                />
              </div>
            )}
          />
        </div>
      );
    default:
      return null;
  }
}

export function ServicesInfoPanel({ content, set }: PanelProps) {
  return (
    <MasterDetailList
      title="Información"
      memoryKey="admin-services-info"
      icon={Info}
      items={SERVICE_INFO_GROUPS}
      onChange={() => {}}
      selectOnly
      visibility={blockVisibility(content, set, ({ id }: { id: InfoGroupId }) => `services.${id}` as const)}
      getItemId={(item) => item.id}
      getItemLabel={(item) => item.label}
      emptyMessage="Sin grupos de información."
      renderItem={(group) => (
        <InfoFields id={group.id} services={content.services} set={set} />
      )}
    />
  );
}
