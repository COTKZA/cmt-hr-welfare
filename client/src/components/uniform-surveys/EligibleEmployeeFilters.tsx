import FilterBar from "@/components/common/FilterBar";
import FilterSelect from "@/components/common/FilterSelect";
import SearchInput from "@/components/common/SearchInput";
import StatusFilter from "@/components/common/StatusFilter";
import { useUnits } from "@/hooks/useOrganization";
import { toOptions, uniformResponseStatus } from "@/utils/status";

type Key = "q" | "departmentId" | "status";

interface Props {
  values: Record<Key, string>;
  onChange: (key: Key, value: string) => void;
  filtered: boolean;
  onClear: () => void;
}

export default function EligibleEmployeeFilters({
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
          options={toOptions(uniformResponseStatus)}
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
    >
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
