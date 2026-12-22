import Select, { type Option } from "./Select";

interface Props {
  label: string;
  /** ข้อความเมื่อไม่กรอง เช่น "ทุกแผนก" */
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
    <label className="block w-full sm:w-auto">
      <span className="sr-only">{label}</span>
      <Select
        options={options}
        placeholder={allLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
