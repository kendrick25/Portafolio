import { handleTablistKeyDown } from "../../../shared/presentation/hooks/focus";

export function SegmentedTabs<T extends string>({
  value,
  onChange,
  tabs,
}: {
  value: T;
  onChange: (key: T) => void;
  tabs: { key: T; label: string }[];
}) {
  return (
    <div
      role="tablist"
      aria-label="Origen del archivo"
      onKeyDown={(e) => handleTablistKeyDown(e, (key) => onChange(key as T))}
      className="inline-flex rounded-lg border border-white/10 bg-black/30 p-0.5 gap-0.5"
    >
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          data-tab={tab.key}
          aria-selected={value === tab.key}
          tabIndex={value === tab.key ? 0 : -1}
          onClick={() => onChange(tab.key)}
          className={`text-[11px] font-semibold px-2.5 py-1.5 rounded-md min-h-8 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
            value === tab.key
              ? "bg-cyan-500/20 text-cyan-200"
              : "text-gray-400 hover:text-white hover:bg-white/5"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
