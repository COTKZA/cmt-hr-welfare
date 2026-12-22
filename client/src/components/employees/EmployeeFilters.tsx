import FilterSelect from "@/components/common/FilterSelect";
import SearchInput from "@/components/common/SearchInput";
import { useUnits } from "@/hooks/useOrganization";

type Key = "q" | "companyId" | "departmentId" | "status";

interface Props {
  values: Record<Key, string>;
  onChange: (key: Key, value: string) => void;
}

export default function EmployeeFilters({ values, onChange }: Props) {
  const { data: companies = [] } = useUnits("companies");
  const { data: departments = [] } = useUnits("departments");

  return (
    <>
      <SearchInput
        label="ค้นหาชื่อหรือรหัส"
        value={values.q}
        onChange={(value) => onChange("q", value)}
      />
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
        label="สถานะ"
        options={[
          { value: "ACTIVE", label: "ทำงานอยู่" },
          { value: "LEFT", label: "พ้นสภาพ" },
          { value: "ALL", label: "ทั้งหมด" },
        ]}
        value={values.status}
        onChange={(value) => onChange("status", value)}
      />
    </>
  );
}
