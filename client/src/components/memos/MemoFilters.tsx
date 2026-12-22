import FilterSelect from "@/components/common/FilterSelect";
import SearchInput from "@/components/common/SearchInput";
import YearFilter from "@/components/common/YearFilter";
import { useUnits } from "@/hooks/useOrganization";
import { memoStatus, toOptions } from "@/utils/status";

type Key = "q" | "yearBe" | "departmentId" | "status";

interface Props {
  values: Record<Key, string>;
  onChange: (key: Key, value: string) => void;
}

export default function MemoFilters({ values, onChange }: Props) {
  const { data: departments = [] } = useUnits("departments");
  return (
    <>
      <SearchInput
        label="ค้นหาเรื่องหรือผู้รับ"
        value={values.q}
        onChange={(value) => onChange("q", value)}
      />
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
      <FilterSelect
        label="สถานะ"
        allLabel="ทุกสถานะ"
        options={toOptions(memoStatus)}
        value={values.status}
        onChange={(value) => onChange("status", value)}
      />
    </>
  );
}
