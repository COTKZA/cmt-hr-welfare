import { useSearchParams } from "react-router";
import QueryBoundary from "@/components/common/QueryBoundary";
import PrintLayout from "@/components/print/PrintLayout";
import PrintSignature from "@/components/print/PrintSignature";
import PrintTable from "@/components/print/PrintTable";
import { useNewHirePrint } from "@/hooks/useNewHireIssues";
import { formatLongDate, today } from "@/utils/date";
import { formatMoney } from "@/utils/money";

/** ประเภทเสื้อเรียงตามแบบฟอร์ม */
const shirts = [
  ["POLO_M", "โปโล (ช)"],
  ["POLO_F", "โปโล (ญ)"],
  ["THAI_M", "ผ้าไทย (ช)"],
  ["THAI_F", "ผ้าไทย (ญ)"],
  ["SHIRT_M", "เชิ้ต (ช)"],
  ["SHIRT_F", "เชิ้ต (ญ)"],
  ["SHOP", "ช็อป"],
  ["TSHIRT", "ยืด"],
  ["SPORT", "Sport"],
];

const widths = [
  3.6,
  6.2,
  13.5,
  12,
  11.2,
  ...shirts.map(() => 3.3),
  4.4,
  5,
  6.4,
  8,
];

const head = (
  <>
    <colgroup>
      {widths.map((width, index) => (
        <col key={index} style={{ width: `${width}%` }} />
      ))}
    </colgroup>
    <thead className="shade-light text-[9pt]">
      <tr>
        <th rowSpan={3}>ลำดับ</th>
        <th rowSpan={3}>รหัสพนักงาน</th>
        <th rowSpan={3}>ชื่อ-สกุล</th>
        <th rowSpan={3}>ตำแหน่ง</th>
        <th rowSpan={3}>แผนก</th>
        <th colSpan={shirts.length}>ประเภทเสื้อ</th>
        <th rowSpan={3}>
          จำนวน
          <br />
          (ตัว)
        </th>
        <th rowSpan={3}>
          กระบอก
          <br />
          น้ำ
        </th>
        <th rowSpan={3}>
          ราคารวม
          <br />
          (บาท)
        </th>
        <th rowSpan={3}>ลงชื่อผู้รับ</th>
      </tr>
      <tr className="text-[8pt]">
        {shirts.map(([code, label]) => (
          <th key={code}>{label}</th>
        ))}
      </tr>
      <tr className="text-[8pt]">
        {shirts.map(([code]) => (
          <th key={code}>Size</th>
        ))}
      </tr>
    </thead>
  </>
);

/** FR-WL-003 รายวัน */
const PrintNewHireIssues = () => {
  const [params] = useSearchParams();
  const date = params.get("date") ?? today();
  const print = useNewHirePrint(date);

  return (
    <QueryBoundary query={print}>
      {({ rows, form }) => {
        const title =
          form?.titleTh ?? "ใบลงทะเบียนรับสวัสดิการสำหรับพนักงานเริ่มงานใหม่";
        return (
          <PrintLayout title={title} orientation="landscape">
            <PrintTable
              form={form}
              header={() => ({
                title: (
                  <>
                    <h1>{title}</h1>
                    <p className="font-semibold">วันที่ {formatLongDate(date)}</p>
                  </>
                ),
                bothCompanies: true,
              })}
              head={head}
              className="dotted-rows"
              rows={rows}
              rowKey={(row) => row.id}
              rowsPerPage={19}
              rowHeight={7.7}
              cells={(row, index) => (
                <>
                  <td className="text-center">{row && index + 1}</td>
                  <td className="text-center">{row?.employeeCode}</td>
                  <td>{row?.employeeName}</td>
                  <td>{row?.positionName}</td>
                  <td>{row?.departmentName}</td>
                  {shirts.map(([code]) => (
                    <td key={code} className="text-center">
                      {row?.sizes[code]}
                    </td>
                  ))}
                  <td className="text-center">{row?.shirtQuantity}</td>
                  <td className="text-center">{row?.bottleQuantity || null}</td>
                  <td className="text-right tabular-nums">
                    {row && formatMoney(row.totalPrice)}
                  </td>
                  <td>
                    {row && (
                      <PrintSignature
                        name={row.signature}
                        signer={row.employeeName}
                      />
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

export default PrintNewHireIssues;
