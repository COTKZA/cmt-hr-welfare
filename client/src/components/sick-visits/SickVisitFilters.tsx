import DateRangeFilter from "@/components/common/DateRangeFilter";
import FilterBar from "@/components/common/FilterBar";
import FilterSelect from "@/components/common/FilterSelect";
import SearchInput from "@/components/common/SearchInput";
import StatusFilter from "@/components/common/StatusFilter";
import { useUnits } from "@/hooks/useOrganization";
import { sickVisitStatus, toOptions } from "@/utils/status";

type Key = "q" | "from" | "to" | "departmentId" | "status";

interface Props {
  values: Record<Key, string>;
  onChange: (key: Key, value: string) => void;
  filtered: boolean;
  onClear: () => void;
}

export default function SickVisitFilters({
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
          options={toOptions(sickVisitStatus)}
          value={values.status}
          onChange={(value) => onChange("status", value)}
        />
      }
      search={
        <SearchInput
          label="ค้นหาชื่อหรือรหัส"
          value={values.q}
          onChange={(value) => onChange("q", value)}
        />
      }
      activeCount={
        [values.from, values.to, values.departmentId].filter(Boolean).length
      }
    >
      <DateRangeFilter from={values.from} to={values.to} onChange={onChange} />
      <FilterSelect
        label="แผนก"
        allLabel="ทุกแผนก"
        options={departments.map((d) => ({ value: d.id, label: d.nameTh }))}
        value={values.departmentId}
        onChange={(value) => onChange("departmentId", value)}
      />
    </FilterBar>
  );
}
