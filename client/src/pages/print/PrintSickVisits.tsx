import { useSearchParams } from "react-router";
import QueryBoundary from "@/components/common/QueryBoundary";
import PrintLayout from "@/components/print/PrintLayout";
import PrintSignature from "@/components/print/PrintSignature";
import PrintTable from "@/components/print/PrintTable";
import { useSickVisitPrint } from "@/hooks/useSickVisits";
import { formatDate, today } from "@/utils/date";
import { formatMoney } from "@/utils/money";

const head = (
  <>
    <colgroup>
      {[4, 13, 13, 14, 11.5, 11.5, 20, 13].map((width, index) => (
        <col key={index} style={{ width: `${width}%` }} />
      ))}
    </colgroup>
    <thead className="shade">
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
  </>
);

/** FR-WL-007, by visit date range. */
const PrintSickVisits = () => {
  const [params] = useSearchParams();
  const from = params.get("from") ?? today();
  const to = params.get("to") ?? today();
  const print = useSickVisitPrint(from, to);

  return (
    <QueryBoundary query={print}>
      {({ rows, form }) => {
        const title = form?.titleTh ?? "ใบบันทึกสวัสดิการเยี่ยมไข้พนักงาน";
        // The form has a single approval date, shown only when every row shares it.
        const dates = new Set(rows.map((row) => row.approvedDate));
        const [approvedDate] = dates;
        return (
          <PrintLayout title={title} orientation="landscape">
            <PrintTable
              form={form}
              header={(page, pageCount) => ({
                title: <h1>{title}</h1>,
                corner: (
                  <div className="grid h-full grid-rows-2 divide-y divide-black *:flex *:items-center *:px-1">
                    <p>
                      วันที่อนุมัติ :{" "}
                      {dates.size === 1 &&
                        approvedDate &&
                        formatDate(approvedDate)}
                    </p>
                    <p>
                      หน้า : {page}/{pageCount}
                    </p>
                  </div>
                ),
              })}
              head={head}
              rows={rows}
              rowKey={(row) => row.id}
              rowsPerPage={20}
              rowHeight={7.7}
              cells={(row, index) => (
                <>
                  <td className="text-center">{index + 1}</td>
                  <td>{row?.firstName}</td>
                  <td>{row?.lastName}</td>
                  <td>{row?.departmentName}</td>
                  <td className="text-right tabular-nums">
                    {row && formatMoney(row.visitCost)}
                  </td>
                  <td className="text-center">
                    {row && formatDate(row.visitDate)}
                  </td>
                  <td>{row?.illnessCause}</td>
                  <td className="text-center">
                    {row?.signature ? (
                      <PrintSignature
                        name={row.signature}
                        signer={row.receivedByName ?? ""}
                      />
                    ) : (
                      row?.receivedByName
                    )}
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

export default PrintSickVisits;
