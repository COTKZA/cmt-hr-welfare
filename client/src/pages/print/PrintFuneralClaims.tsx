import { useSearchParams } from "react-router";
import QueryBoundary from "@/components/common/QueryBoundary";
import PrintLayout from "@/components/print/PrintLayout";
import PrintTable from "@/components/print/PrintTable";
import { useFuneralPrint } from "@/hooks/useFuneralClaims";
import { currentYearBe, formatDate } from "@/utils/date";
import { formatMoney } from "@/utils/money";

const head = (
  <>
    <colgroup>
      {[5, 8.5, 19.5, 13, 8, 8, 11, 8.5, 8.5, 10].map((width, index) => (
        <col key={index} style={{ width: `${width}%` }} />
      ))}
    </colgroup>
    <thead>
      <tr>
        <th rowSpan={2}>ลำดับที่</th>
        <th rowSpan={2}>วันที่ได้รับแจ้ง</th>
        <th rowSpan={2}>
          พนักงานเจ้าของผู้เสียชีวิต
          <br />
          <span className="text-[8.5pt]">(กรณีพนักงานเสียชีวิตให้ระบุชื่อผู้แจ้ง)</span>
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
  </>
);

/** FR-WL-002, one per year. */
const PrintFuneralClaims = () => {
  const [params] = useSearchParams();
  const year = Number(params.get("year")) || currentYearBe();
  const print = useFuneralPrint(year);

  return (
    <QueryBoundary query={print}>
      {({ rows, form }) => {
        const title =
          form?.titleTh ?? "บันทึกการแจ้งขอสวัสดิการฌาปนกิจศพและเงินช่วยเหลือพนักงาน";
        return (
          <PrintLayout title={title} orientation="landscape">
            <PrintTable
              form={form}
              header={() => ({
                title: <h1>{title}</h1>,
                corner: (
                  <p className="text-center font-semibold">
                    ปี พ.ศ.
                    <br />
                    {year}
                  </p>
                ),
                band: true,
              })}
              head={head}
              className="dotted-rows"
              rows={rows}
              rowKey={(row) => row.seqNo}
              rowsPerPage={19}
              rowHeight={8}
              cells={(row) => (
                <>
                  <td className="text-center">{row?.seqNo}</td>
                  <td>{row && formatDate(row.notifiedDate)}</td>
                  <td>{row?.employeeOrInformant}</td>
                  <td>{row?.deceasedName}</td>
                  <td>{row?.relationshipName}</td>
                  <td>{row && formatDate(row.deathDate)}</td>
                  <td>{row?.cremationDate && formatDate(row.cremationDate)}</td>
                  <td>{row && formatDate(row.hireDate)}</td>
                  <td>{row?.serviceText}</td>
                  <td className="text-right tabular-nums">
                    {row &&
                      row.benefitAmount !== null &&
                      formatMoney(row.benefitAmount)}
                  </td>
                </>
              )}
            />
          </PrintLayout>
        );
      }}
    </QueryBoundary>
  );
};

export default PrintFuneralClaims;
