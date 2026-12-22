import DateRangeFilter from "@/components/common/DateRangeFilter";
import FilterSelect from "@/components/common/FilterSelect";
import SearchInput from "@/components/common/SearchInput";
import { useUnits } from "@/hooks/useOrganization";
import { newHireIssueStatus, toOptions } from "@/utils/status";

type Key = "q" | "from" | "to" | "departmentId" | "status";

interface Props {
  values: Record<Key, string>;
  onChange: (key: Key, value: string) => void;
}

export default function NewHireIssueFilters({ values, onChange }: Props) {
  const { data: departments = [] } = useUnits("departments");
  return (
    <>
      <SearchInput
        label="ค้นหาชื่อหรือรหัส"
        value={values.q}
        onChange={(value) => onChange("q", value)}
      />
      <DateRangeFilter from={values.from} to={values.to} onChange={onChange} />
      <FilterSelect
        label="แผนก"
        allLabel="ทุกแผนก"
        options={departments.map((d) => ({ value: d.id, label: d.nameTh }))}
        value={values.departmentId}
        onChange={(value) => onChange("departmentId", value)}
      />
      <FilterSelect
        label="สถานะ"
        allLabel="ทุกสถานะ"
        options={toOptions(newHireIssueStatus)}
        value={values.status}
        onChange={(value) => onChange("status", value)}
      />
    </>
  );
}
