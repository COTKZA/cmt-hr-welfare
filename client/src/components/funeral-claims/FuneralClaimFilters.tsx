import FilterSelect from "@/components/common/FilterSelect";
import SearchInput from "@/components/common/SearchInput";
import YearFilter from "@/components/common/YearFilter";
import { funeralClaimStatus, toOptions } from "@/utils/status";

type Key = "q" | "yearBe" | "status";

interface Props {
  values: Record<Key, string>;
  onChange: (key: Key, value: string) => void;
}

export default function FuneralClaimFilters({ values, onChange }: Props) {
  return (
    <>
      <SearchInput
        label="ค้นหาพนักงานหรือผู้เสียชีวิต"
        value={values.q}
        onChange={(value) => onChange("q", value)}
      />
      <YearFilter
        value={values.yearBe}
        onChange={(value) => onChange("yearBe", value)}
      />
      <FilterSelect
        label="สถานะ"
        allLabel="ทุกสถานะ"
        options={toOptions(funeralClaimStatus)}
        value={values.status}
        onChange={(value) => onChange("status", value)}
      />
    </>
  );
}
