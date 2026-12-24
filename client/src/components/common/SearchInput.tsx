import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

/** Debounces the query by 300 ms. */
export default function SearchInput({ label, value, onChange }: Props) {
  const [text, setText] = useState(value);
  const timer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <label className="relative block min-w-0 grow-99 basis-40">
      <span className="sr-only">{label}</span>
      <Search
        size={18}
        aria-hidden
        className="absolute top-1/2 left-3 -translate-y-1/2 text-muted"
      />
      <input
        type="search"
        className="control pl-10"
        placeholder={label}
        maxLength={100}
        value={text}
        onChange={(event) => {
          const next = event.target.value;
          setText(next);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => onChange(next.trim()), 300);
        }}
      />
    </label>
  );
}
