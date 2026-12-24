interface Props<T extends string> {
  label: string;
  tabs: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export default function Tabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
}: Props<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex gap-1 overflow-x-auto border-b border-linen"
    >
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          aria-pressed={tab.value === value}
          onClick={() => onChange(tab.value)}
          className={`-mb-px h-11 border-b-3 px-4 whitespace-nowrap transition-colors duration-150 focus-visible:-outline-offset-2 ${tab.value === value ? "border-brass font-medium text-navy" : "border-transparent text-muted hover:text-navy"}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
