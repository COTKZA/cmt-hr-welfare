import FilterBar from "@/components/common/FilterBar";
import SearchInput from "@/components/common/SearchInput";
import StatusFilter from "@/components/common/StatusFilter";
import YearFilter from "@/components/common/YearFilter";
import { funeralClaimStatus, toOptions } from "@/utils/status";

type Key = "q" | "yearBe" | "status";

interface Props {
  values: Record<Key, string>;
  onChange: (key: Key, value: string) => void;
  filtered: boolean;
  onClear: () => void;
}

export default function FuneralClaimFilters({
  values,
  onChange,
  filtered,
  onClear,
}: Props) {
  return (
    <FilterBar
      filtered={filtered}
      onClear={onClear}
      status={
        <StatusFilter
          allLabel="ทุกสถานะ"
          options={toOptions(funeralClaimStatus)}
          value={values.status}
          onChange={(value) => onChange("status", value)}
        />
      }
      search={
        <SearchInput
          label="ค้นหาพนักงานหรือผู้เสียชีวิต"
          value={values.q}
          onChange={(value) => onChange("q", value)}
        />
      }
    >
      <YearFilter
        value={values.yearBe}
        onChange={(value) => onChange("yearBe", value)}
      />
    </FilterBar>
  );
}
