import { useParams } from "react-router";
import QueryBoundary from "@/components/common/QueryBoundary";
import MemoSheet from "@/components/print/MemoSheet";
import PrintLayout from "@/components/print/PrintLayout";
import { useMemoPrint } from "@/hooks/useMemos";

/** FR-GA-004 รายใบ ถ้ามีหลายหน่วยงานตอบกลับ พิมพ์แผ่นละ 1 คำตอบ */
const PrintMemo = () => {
  const print = useMemoPrint(Number(useParams().id));
  return (
    <QueryBoundary query={print}>
      {({ memo, form }) => (
        <PrintLayout title={`Memo ${memo.memoNo}`} orientation="portrait">
          {(memo.responses.length > 0 ? memo.responses : [null]).map(
            (response) => (
              <MemoSheet
                key={response?.id ?? "blank"}
                memo={memo}
                response={response}
                form={form}
              />
            ),
          )}
        </PrintLayout>
      )}
    </QueryBoundary>
  );
};

export default PrintMemo;
