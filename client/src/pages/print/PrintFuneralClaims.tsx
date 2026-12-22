import { useSearchParams } from "react-router";
import QueryBoundary from "@/components/common/QueryBoundary";
import PrintLayout from "@/components/print/PrintLayout";
import { useFuneralPrint } from "@/hooks/useFuneralClaims";
import { currentYearBe, formatDate } from "@/utils/date";
import { formatMoney } from "@/utils/money";

/** FR-WL-002 รายปี */
const PrintFuneralClaims = () => {
  const [params] = useSearchParams();
  const year = Number(params.get("year")) || currentYearBe();
  const print = useFuneralPrint(year);

  return (
    <QueryBoundary query={print}>
      {({ rows, form }) => (
        <PrintLayout
          title={
            form?.titleTh ?? "บันทึกการแจ้งขอสวัสดิการฌาปนกิจศพและเงินช่วยเหลือพนักงาน"
          }
          orientation="landscape"
          corner={`ปี พ.ศ. ${year}`}
          form={form}
        >
          <table>
            <thead>
              <tr>
                <th rowSpan={2}>ลำดับที่</th>
                <th rowSpan={2}>วันที่ได้รับแจ้ง</th>
                <th rowSpan={2}>
                  พนักงานเจ้าของผู้เสียชีวิต
                  <br />
                  (กรณีพนักงานเสียชีวิตให้ระบุชื่อผู้แจ้ง)
                </th>
                <th rowSpan={2}>ผู้เสียชีวิต</th>
                <th rowSpan={2}>ความสัมพันธ์</th>
                <th rowSpan={2}>วันที่เสียชีวิต</th>
                <th rowSpan={2}>กำหนดฌาปนกิจศพ</th>
                <th colSpan={2}>การคำนวณเงินสวัสดิการ</th>
                <th rowSpan={2}>เงินสวัสดิการที่ได้</th>
              </tr>
              <tr>
                <th>วันเริ่มงาน</th>
                <th>อายุงานรวม</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.seqNo}>
                  <td className="text-center">{row.seqNo}</td>
                  <td>{formatDate(row.notifiedDate)}</td>
                  <td>{row.employeeOrInformant}</td>
                  <td>{row.deceasedName}</td>
                  <td>{row.relationshipName}</td>
                  <td>{formatDate(row.deathDate)}</td>
                  <td>{formatDate(row.cremationDate)}</td>
                  <td>{formatDate(row.hireDate)}</td>
                  <td>{row.serviceText}</td>
                  <td className="text-right tabular-nums">
                    {formatMoney(row.benefitAmount)}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={10} className="text-center">
                    ไม่มีรายการในปีนี้
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </PrintLayout>
      )}
    </QueryBoundary>
  );
};

export default PrintFuneralClaims;
