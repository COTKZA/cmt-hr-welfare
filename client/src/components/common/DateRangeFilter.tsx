interface Props {
  from: string;
  to: string;
  onChange: (key: "from" | "to", value: string) => void;
}

export default function DateRangeFilter({ from, to, onChange }: Props) {
  return (
    // Keeps both dates on the same line.
    <div className="flex gap-3 max-sm:w-full max-sm:flex-col">
      <label className="flex w-full items-center gap-2 sm:w-auto">
        <span className="text-sm text-muted max-sm:w-12">ตั้งแต่</span>
        <input
          type="date"
          className="control flex-1 sm:w-auto"
          max={to || undefined}
          value={from}
          onChange={(event) => onChange("from", event.target.value)}
        />
      </label>
      <label className="flex w-full items-center gap-2 sm:w-auto">
        <span className="text-sm text-muted max-sm:w-12">ถึง</span>
        <input
          type="date"
          className="control flex-1 sm:w-auto"
          min={from || undefined}
          value={to}
          onChange={(event) => onChange("to", event.target.value)}
        />
      </label>
    </div>
  );
}
