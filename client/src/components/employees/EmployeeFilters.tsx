import FilterBar from "@/components/common/FilterBar";
import FilterSelect from "@/components/common/FilterSelect";
import SearchInput from "@/components/common/SearchInput";
import StatusFilter from "@/components/common/StatusFilter";
import { useUnits } from "@/hooks/useOrganization";
import { employeeTypeOptions } from "@/utils/status";

type Key =
  | "q"
  | "companyId"
  | "departmentId"
  | "positionId"
  | "employeeType"
  | "status";

interface Props {
  values: Record<Key, string>;
  onChange: (key: Key, value: string) => void;
  filtered: boolean;
  onClear: () => void;
}

export default function EmployeeFilters({
  values,
  onChange,
  filtered,
  onClear,
}: Props) {
  const { data: companies = [] } = useUnits("companies");
  const { data: departments = [] } = useUnits("departments");
  const { data: positions = [] } = useUnits("positions");

  return (
    <FilterBar
      filtered={filtered}
      onClear={onClear}
      status={
        <StatusFilter
          options={[
            { value: "ACTIVE", label: "ทำงานอยู่" },
            { value: "LEFT", label: "พ้นสภาพ" },
            { value: "ALL", label: "ทั้งหมด" },
          ]}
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
        [
          values.companyId,
          values.departmentId,
          values.positionId,
          values.employeeType,
        ].filter(Boolean).length
      }
    >
      <FilterSelect
        label="บริษัท"
        allLabel="ทุกบริษัท"
        options={companies.map((c) => ({ value: c.id, label: c.code }))}
        value={values.companyId}
        onChange={(value) => onChange("companyId", value)}
      />
      <FilterSelect
        label="แผนก"
        allLabel="ทุกแผนก"
        options={departments.map((d) => ({ value: d.id, label: d.nameTh }))}
        value={values.departmentId}
        onChange={(value) => onChange("departmentId", value)}
      />
      <FilterSelect
        label="ตำแหน่ง"
        allLabel="ทุกตำแหน่ง"
        options={positions.map((p) => ({ value: p.id, label: p.nameTh }))}
        value={values.positionId}
        onChange={(value) => onChange("positionId", value)}
      />
      <FilterSelect
        label="ประเภทพนักงาน"
        allLabel="ทุกประเภท"
        options={employeeTypeOptions}
        value={values.employeeType}
        onChange={(value) => onChange("employeeType", value)}
      />
    </FilterBar>
  );
}
