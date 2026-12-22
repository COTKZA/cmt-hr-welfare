import DescriptionList from "@/components/common/DescriptionList";
import { formatDate } from "@/utils/date";
import type { Employee } from "@/types/employees";

export default function EmployeeProfile({ employee }: { employee: Employee }) {
  return (
    <DescriptionList
      items={[
        { label: "รหัสพนักงาน", value: employee.employeeCode },
        { label: "บริษัท", value: employee.company.nameTh },
        { label: "แผนก", value: employee.department.nameTh },
        { label: "ตำแหน่ง", value: employee.position?.nameTh },
        { label: "วันเริ่มงาน", value: formatDate(employee.hireDate) },
        {
          label: "วันพ้นสภาพ",
          value: employee.endDate ? formatDate(employee.endDate) : "ยังทำงานอยู่",
        },
      ]}
    />
  );
}
