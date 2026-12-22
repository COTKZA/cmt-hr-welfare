import { useSearchParams } from "react-router";
import QueryBoundary from "@/components/common/QueryBoundary";
import PrintLayout from "@/components/print/PrintLayout";
import PrintSignature from "@/components/print/PrintSignature";
import { useSickVisitPrint } from "@/hooks/useSickVisits";
import { formatDate, today } from "@/utils/date";
import { formatMoney } from "@/utils/money";

/** FR-WL-007 ตามช่วงวันที่เยี่ยม */
const PrintSickVisits = () => {
  const [params] = useSearchParams();
  const from = params.get("from") ?? today();
  const to = params.get("to") ?? today();
  const print = useSickVisitPrint(from, to);

  return (
    <QueryBoundary query={print}>
      {({ rows, form }) => {
        // หัวแบบฟอร์มมีวันที่อนุมัติช่องเดียว แสดงเมื่อทุกแถวอนุมัติวันเดียวกัน
        const dates = new Set(rows.map((row) => row.approvedDate));
        const [approvedDate] = dates;
        return (
          <PrintLayout
            title={form?.titleTh ?? "ใบบันทึกสวัสดิการเยี่ยมไข้พนักงาน"}
            orientation="landscape"
            corner={
              <>
                <p>
                  วันที่อนุมัติ:{" "}
                  {dates.size === 1 && approvedDate
                    ? formatDate(approvedDate)
                    : "................"}
                </p>
                <p>
                  {formatDate(from)} ถึง {formatDate(to)}
                </p>
              </>
            }
            form={form}
          >
            <table>
              <thead>
                <tr>
                  <th>ลำดับ</th>
                  <th>ชื่อ</th>
                  <th>สกุล</th>
                  <th>แผนก</th>
                  <th>
                    ค่าใช้จ่าย
                    <br />
                    ในการเยี่ยมไข้ (บาท)
                  </th>
                  <th>วันที่เยี่ยมไข้</th>
                  <th>สาเหตุการเจ็บป่วย</th>
                  <th>ลงชื่อรับของเยี่ยมไข้</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={row.id}>
                    <td className="text-center">{index + 1}</td>
                    <td>{row.firstName}</td>
                    <td>{row.lastName}</td>
                    <td>{row.departmentName}</td>
                    <td className="text-right tabular-nums">
                      {formatMoney(row.visitCost)}
                    </td>
                    <td>{formatDate(row.visitDate)}</td>
                    <td>{row.illnessCause}</td>
                    <td className="text-center">
                      <PrintSignature
                        name={row.signature}
                        signer={row.receivedByName ?? ""}
                      />
                      {row.receivedByName}
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center">
                      ไม่มีรายการในช่วงวันที่นี้
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </PrintLayout>
        );
      }}
    </QueryBoundary>
  );
};

export default PrintSickVisits;
