import QueryBoundary from "@/components/common/QueryBoundary";
import MemoSheet from "@/components/print/MemoSheet";
import PrintLayout from "@/components/print/PrintLayout";
import { useFormRevisions } from "@/hooks/useFormRevisions";
import { today } from "@/utils/date";
import type { FormRevision } from "@/types/form-revisions";

/** ครั้งที่แก้ไขล่าสุดที่เริ่มใช้แล้ว */
function currentRevision(revisions: FormRevision[]) {
  return (
    revisions
      .filter((r) => r.formCode === "FR-GA-004" && r.effectiveDate <= today())
      .sort(
        (a, b) =>
          b.effectiveDate.localeCompare(a.effectiveDate) ||
          b.revisionNo - a.revisionNo,
      )
      .at(0) ?? null
  );
}

/** FR-GA-004 แบบฟอร์มเปล่าไว้เขียนด้วยมือ */
const PrintBlankMemo = () => {
  const revisions = useFormRevisions();
  return (
    <QueryBoundary query={revisions}>
      {(data) => (
        <PrintLayout title="แบบฟอร์ม Memo เปล่า" orientation="portrait">
          <MemoSheet memo={null} response={null} form={currentRevision(data)} />
        </PrintLayout>
      )}
    </QueryBoundary>
  );
};

export default PrintBlankMemo;
