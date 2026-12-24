import DescriptionList from "@/components/common/DescriptionList";
import { formatDate } from "@/utils/date";
import { employeeTypeLabels } from "@/utils/status";
import type { Employee } from "@/types/employees";

export default function EmployeeProfile({ employee }: { employee: Employee }) {
  return (
    <DescriptionList
      items={[
        { label: "รหัสพนักงาน", value: employee.employeeCode },
        { label: "บริษัท", value: employee.company.nameTh },
        { label: "แผนก", value: employee.department.nameTh },
        { label: "ตำแหน่ง", value: employee.position?.nameTh },
        { label: "ระดับ", value: employee.level },
        {
          label: "ประเภทพนักงาน",
          value: employeeTypeLabels[employee.employeeType],
        },
        {
          label: "วันเริ่มงาน",
          value: employee.hireDate ? formatDate(employee.hireDate) : "ยังไม่ระบุ",
        },
        {
          label: "วันพ้นสภาพ",
          value: employee.endDate ? formatDate(employee.endDate) : "ยังทำงานอยู่",
        },
      ]}
    />
  );
}
