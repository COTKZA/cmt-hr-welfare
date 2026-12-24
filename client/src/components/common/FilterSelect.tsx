import Select, { type Option } from "./Select";

interface Props {
  label: string;
  /** Label for the unfiltered option, e.g. "ทุกแผนก". */
  allLabel?: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
}

export default function FilterSelect({
  label,
  allLabel,
  options,
  value,
  onChange,
}: Props) {
  return (
    <label className="block w-full sm:w-44">
      <span className="sr-only">{label}</span>
      <Select
        // Highlights the filters currently in use.
        className={value ? "border-navy bg-navy-tint" : ""}
        options={options}
        placeholder={allLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
