import { Link } from "react-router";
import DataTable from "@/components/common/DataTable";
import StatusBadge from "@/components/common/StatusBadge";
import { formatDate } from "@/utils/date";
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
          cell: (employee) => (
            <Link
              to={`/employees/${employee.id}`}
              className="inline-flex min-h-11 items-center font-medium text-navy underline-offset-4 hover:underline"
            >
              {employee.name}
            </Link>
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
            <StatusBadge
              status={
                employee.isActive
                  ? { label: "ทำงานอยู่", tone: "success" }
                  : { label: "พ้นสภาพ", tone: "neutral" }
              }
            />
          ),
        },
      ]}
    />
  );
}
