import { useState } from "react";
import Button from "@/components/common/Button";
import EmptyState from "@/components/common/EmptyState";
import FilterBar from "@/components/common/FilterBar";
import Pagination from "@/components/common/Pagination";
import QueryBoundary from "@/components/common/QueryBoundary";
import EmployeeFilters from "@/components/employees/EmployeeFilters";
import EmployeeFormModal from "@/components/employees/EmployeeFormModal";
import EmployeeTable from "@/components/employees/EmployeeTable";
import { useCan } from "@/hooks/useAuth";
import { useEmployees } from "@/hooks/useEmployees";
import { useUrlFilters } from "@/hooks/useUrlFilters";

const EmployeeList = () => {
  const { values, page, setFilter, setPage } = useUrlFilters(
    ["q", "companyId", "departmentId", "status"],
    { status: "ACTIVE" },
  );
  const employees = useEmployees({ ...values, page });
  const canManage = useCan()("manageWelfare");
  const [adding, setAdding] = useState(false);

  return (
    <>
      <FilterBar
        actions={
          canManage && (
            <Button onClick={() => setAdding(true)}>เพิ่มพนักงาน</Button>
          )
        }
      >
        <EmployeeFilters values={values} onChange={setFilter} />
      </FilterBar>
      <QueryBoundary query={employees}>
        {(data) =>
          data.total === 0 ? (
            <EmptyState message="ไม่พบพนักงานตามเงื่อนไขนี้" />
          ) : (
            <>
              <EmployeeTable employees={data.items} />
              <Pagination {...data} onChange={setPage} />
            </>
          )
        }
      </QueryBoundary>
      {adding && <EmployeeFormModal onClose={() => setAdding(false)} />}
    </>
  );
};

export default EmployeeList;
