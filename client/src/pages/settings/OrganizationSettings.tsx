import { type ComponentType, useState } from "react";
import Button from "@/components/common/Button";
import FilterBar from "@/components/common/FilterBar";
import QueryBoundary from "@/components/common/QueryBoundary";
import Tabs from "@/components/common/Tabs";
import CompanyFormModal from "@/components/settings/organization/CompanyFormModal";
import DepartmentFormModal from "@/components/settings/organization/DepartmentFormModal";
import PositionFormModal from "@/components/settings/organization/PositionFormModal";
import type { UnitFormProps } from "@/components/settings/organization/UnitFormModal";
import UnitTable from "@/components/settings/organization/UnitTable";
import { useCan } from "@/hooks/useAuth";
import { useUnits } from "@/hooks/useOrganization";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import type { OrganizationUnit, UnitKind } from "@/types/organization";

const sections: Record<
  UnitKind,
  { noun: string; FormModal: ComponentType<UnitFormProps> }
> = {
  companies: { noun: "บริษัท", FormModal: CompanyFormModal },
  departments: { noun: "แผนก", FormModal: DepartmentFormModal },
  positions: { noun: "ตำแหน่ง", FormModal: PositionFormModal },
};
const tabs = (Object.keys(sections) as UnitKind[]).map((value) => ({
  value,
  label: sections[value].noun,
}));

const OrganizationSettings = () => {
  const { values, setFilter } = useUrlFilters(["tab"], { tab: "companies" });
  const kind = values.tab in sections ? (values.tab as UnitKind) : "companies";
  const { noun, FormModal } = sections[kind];
  const units = useUnits(kind);
  const canManage = useCan()("manageSettings");
  /** "new" = เพิ่ม */
  const [editing, setEditing] = useState<OrganizationUnit | "new" | null>(null);

  return (
    <>
      <Tabs
        label="ข้อมูลองค์กร"
        tabs={tabs}
        value={kind}
        onChange={(value) => setFilter("tab", value)}
      />
      {canManage && (
        <FilterBar
          actions={<Button onClick={() => setEditing("new")}>เพิ่ม{noun}</Button>}
        >
          <p className="text-muted">
            รายการที่เลิกใช้ให้ปิดใช้งานแทนการลบ เอกสารเก่าจึงยังแสดงได้ครบ
          </p>
        </FilterBar>
      )}
      <QueryBoundary query={units}>
        {(data) => (
          <UnitTable
            noun={noun}
            units={data}
            onEdit={canManage ? setEditing : undefined}
          />
        )}
      </QueryBoundary>
      {editing && (
        <FormModal
          unit={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
};

export default OrganizationSettings;
