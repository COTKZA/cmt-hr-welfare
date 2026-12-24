import { Pencil } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router";
import BackLink from "@/components/common/BackLink";
import Button from "@/components/common/Button";
import Card from "@/components/common/Card";
import PageHeader from "@/components/common/PageHeader";
import QueryBoundary from "@/components/common/QueryBoundary";
import EmployeeFormModal from "@/components/employees/EmployeeFormModal";
import EmployeeProfile from "@/components/employees/EmployeeProfile";
import EndEmploymentModal from "@/components/employees/EndEmploymentModal";
import WelfareHistory from "@/components/employees/WelfareHistory";
import { useCan } from "@/hooks/useAuth";
import { useEmployee, useWelfareHistory } from "@/hooks/useEmployees";
import { employmentStatus } from "@/utils/status";

const EmployeeDetail = () => {
  const id = Number(useParams().id);
  const employee = useEmployee(id);
  const history = useWelfareHistory(id);
  const canManage = useCan()("manageWelfare");
  const [modal, setModal] = useState<"edit" | "end" | null>(null);
  const close = () => setModal(null);

  return (
    <>
      <BackLink to="/employees" label="รายชื่อพนักงาน" />
      <QueryBoundary query={employee}>
        {(data) => (
          <>
            <PageHeader
              title={`${data.titlePrefix ?? ""}${data.name}`}
              status={employmentStatus(data.isActive)}
              actions={
                canManage && (
                  <>
                    <Button variant="secondary" onClick={() => setModal("end")}>
                      บันทึกพ้นสภาพ
                    </Button>
                    <Button onClick={() => setModal("edit")}>
                      <Pencil size={18} aria-hidden /> แก้ไข
                    </Button>
                  </>
                )
              }
            />
            <Card>
              <EmployeeProfile employee={data} />
            </Card>
            {modal === "edit" && (
              <EmployeeFormModal employee={data} onClose={close} />
            )}
            {modal === "end" && (
              <EndEmploymentModal employee={data} onClose={close} />
            )}
          </>
        )}
      </QueryBoundary>
      <section className="space-y-3">
        <h2>ประวัติสวัสดิการ</h2>
        <QueryBoundary query={history}>
          {(entries) => <WelfareHistory entries={entries} />}
        </QueryBoundary>
      </section>
    </>
  );
};

export default EmployeeDetail;
