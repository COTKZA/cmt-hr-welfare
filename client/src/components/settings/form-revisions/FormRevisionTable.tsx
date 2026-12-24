import DataTable from "@/components/common/DataTable";
import { formatDate } from "@/utils/date";
import type { FormRevision } from "@/types/form-revisions";

export default function FormRevisionTable({
  revisions,
}: {
  revisions: FormRevision[];
}) {
  return (
    <DataTable
      caption="ทะเบียนแบบฟอร์ม"
      rows={revisions}
      rowKey={(revision) => revision.id}
      columns={[
        { header: "รหัสฟอร์ม", cell: (revision) => revision.formCode },
        {
          header: "ชื่อแบบฟอร์ม",
          role: "title",
          cell: (revision) => revision.titleTh,
        },
        {
          header: "แก้ไขครั้งที่",
          align: "right",
          cell: (revision) => String(revision.revisionNo).padStart(2, "0"),
        },
        {
          header: "วันที่เริ่มใช้",
          cell: (revision) => formatDate(revision.effectiveDate),
        },
      ]}
    />
  );
}
