import FilterBar from "@/components/common/FilterBar";
import FilterSelect from "@/components/common/FilterSelect";
import SearchInput from "@/components/common/SearchInput";
import StatusFilter from "@/components/common/StatusFilter";
import YearFilter from "@/components/common/YearFilter";
import { useUnits } from "@/hooks/useOrganization";
import { memoStatus, toOptions } from "@/utils/status";

type Key = "q" | "yearBe" | "departmentId" | "status";

interface Props {
  values: Record<Key, string>;
  onChange: (key: Key, value: string) => void;
  filtered: boolean;
  onClear: () => void;
}

export default function MemoFilters({
  values,
  onChange,
  filtered,
  onClear,
}: Props) {
  const { data: departments = [] } = useUnits("departments");
  return (
    <FilterBar
      filtered={filtered}
      onClear={onClear}
      status={
        <StatusFilter
          allLabel="ทุกสถานะ"
          options={toOptions(memoStatus)}
          value={values.status}
          onChange={(value) => onChange("status", value)}
        />
      }
      search={
        <SearchInput
          label="ค้นหาเรื่องหรือผู้รับ"
          value={values.q}
          onChange={(value) => onChange("q", value)}
        />
      }
      activeCount={[values.yearBe, values.departmentId].filter(Boolean).length}
    >
      <YearFilter
        value={values.yearBe}
        onChange={(value) => onChange("yearBe", value)}
      />
      <FilterSelect
        label="หน่วยงาน"
        allLabel="ทุกหน่วยงาน"
        options={departments.map((d) => ({ value: d.id, label: d.nameTh }))}
        value={values.departmentId}
        onChange={(value) => onChange("departmentId", value)}
      />
    </FilterBar>
  );
}
