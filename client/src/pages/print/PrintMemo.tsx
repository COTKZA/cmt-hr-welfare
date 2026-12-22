import { useParams } from "react-router";
import QueryBoundary from "@/components/common/QueryBoundary";
import PrintLayout from "@/components/print/PrintLayout";
import MemoSheet from "@/components/print/MemoSheet";
import { useMemoPrint } from "@/hooks/useMemos";

/** FR-GA-004 รายใบ ถ้ามีหลายหน่วยงานตอบกลับ พิมพ์หน้าละ 1 คำตอบ */
const PrintMemo = () => {
  const print = useMemoPrint(Number(useParams().id));
  return (
    <QueryBoundary query={print}>
      {({ memo, form }) => (
        <PrintLayout
          title="General Memorandum (Internal Communication)"
          orientation="portrait"
          corner={
            <>
              <p className="font-semibold">No. {memo.memoNo}</p>
              <p className="text-[8pt]">หน่วยงาน - พ.ศ. - ลำดับที่</p>
            </>
          }
          form={form}
        >
          {(memo.responses.length > 0 ? memo.responses : [null]).map(
            (response, index) => (
              <MemoSheet
                key={response?.id ?? "blank"}
                memo={memo}
                response={response}
                startsNewPage={index > 0}
              />
            ),
          )}
        </PrintLayout>
      )}
    </QueryBoundary>
  );
};

export default PrintMemo;
