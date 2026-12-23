import DataTable from "@/components/common/DataTable";
import RowLink from "@/components/common/RowLink";
import StatusBadge from "@/components/common/StatusBadge";
import { formatDate } from "@/utils/date";
import { employmentStatus } from "@/utils/status";
import type { Employee } from "@/types/employees";

export default function EmployeeTable({
  employees,
}: {
  employees: Employee[];
}) {
  return (
    <DataTable
      caption="พนักงาน"
      rows={employees}
      rowKey={(employee) => employee.id}
      columns={[
        { header: "รหัส", cell: (employee) => employee.employeeCode },
        {
          header: "ชื่อ-สกุล",
          role: "title",
          cell: (employee) => (
            <RowLink to={`/employees/${employee.id}`}>{employee.name}</RowLink>
          ),
        },
        { header: "บริษัท", cell: (employee) => employee.company.code },
        { header: "แผนก", cell: (employee) => employee.department.nameTh },
        {
          header: "ตำแหน่ง",
          cell: (employee) => employee.position?.nameTh ?? "-",
        },
        {
          header: "วันเริ่มงาน",
          cell: (employee) => formatDate(employee.hireDate),
        },
        {
          header: "สถานะ",
          cell: (employee) => (
            <StatusBadge status={employmentStatus(employee.isActive)} />
          ),
        },
      ]}
    />
  );
}
