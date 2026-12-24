import { currentYearBe } from "@/utils/date";
import FilterSelect from "./FilterSelect";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

const options = Array.from({ length: 6 }, (_, index) => {
  const year = currentYearBe() - index;
  return { value: year, label: `ปี ${year}` };
});

/** Current year and the previous five. */
export default function YearFilter({ value, onChange }: Props) {
  return (
    <FilterSelect
      label="ปี"
      allLabel="ทุกปี"
      options={options}
      value={value}
      onChange={onChange}
    />
  );
}
