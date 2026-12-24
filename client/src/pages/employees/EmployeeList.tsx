import { Plus } from "lucide-react";
import Button from "@/components/common/Button";
import EmptyState from "@/components/common/EmptyState";
import PageHeader from "@/components/common/PageHeader";
import Pagination from "@/components/common/Pagination";
import QueryBoundary from "@/components/common/QueryBoundary";
import EmployeeFilters from "@/components/employees/EmployeeFilters";
import EmployeeFormModal from "@/components/employees/EmployeeFormModal";
import EmployeeTable from "@/components/employees/EmployeeTable";
import { useCan } from "@/hooks/useAuth";
import { useEmployees } from "@/hooks/useEmployees";
import { useUrlFilters } from "@/hooks/useUrlFilters";

const EmployeeList = () => {
  const { values, page, filtered, setFilter, setPage, clearFilters } =
    useUrlFilters(
      [
        "q",
        "companyId",
        "departmentId",
        "positionId",
        "employeeType",
        "status",
      ],
      { status: "ACTIVE" },
    );
  const employees = useEmployees({ ...values, page });
  const canManage = useCan()("manageWelfare");
  // Kept in the URL so dashboard shortcuts can open the modal directly.
  const { values: popup, setFilter: setPopup } = useUrlFilters(["new"]);
  const setAdding = (open: boolean) =>
    setPopup("new", open ? "1" : "", { keepPage: true });

  return (
    <>
      <PageHeader
        actions={
          canManage && (
            <Button onClick={() => setAdding(true)}>
              <Plus size={18} aria-hidden /> เพิ่มพนักงาน
            </Button>
          )
        }
      />
      <EmployeeFilters
        values={values}
        onChange={setFilter}
        filtered={filtered}
        onClear={clearFilters}
      />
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
      {canManage && popup.new && (
        <EmployeeFormModal onClose={() => setAdding(false)} />
      )}
    </>
  );
};

export default EmployeeList;
