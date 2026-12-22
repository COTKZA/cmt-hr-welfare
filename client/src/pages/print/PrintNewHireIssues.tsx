import { useSearchParams } from "react-router";
import QueryBoundary from "@/components/common/QueryBoundary";
import PrintLayout from "@/components/print/PrintLayout";
import PrintSignature from "@/components/print/PrintSignature";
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

/** FR-WL-003 รายวัน */
const PrintNewHireIssues = () => {
  const [params] = useSearchParams();
  const date = params.get("date") ?? today();
  const print = useNewHirePrint(date);

  return (
    <QueryBoundary query={print}>
      {({ rows, form }) => (
        <PrintLayout
          title={form?.titleTh ?? "ใบลงทะเบียนรับสวัสดิการสำหรับพนักงานเริ่มงานใหม่"}
          orientation="landscape"
          bothCompanies
          corner={`วันที่ ${formatLongDate(date)}`}
          form={form}
        >
          <table>
            <thead>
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
                <th rowSpan={3}>กระบอกน้ำ</th>
                <th rowSpan={3}>
                  ราคารวม
                  <br />
                  (บาท)
                </th>
                <th rowSpan={3}>ลงชื่อผู้รับ</th>
              </tr>
              <tr>
                {shirts.map(([code, label]) => (
                  <th key={code}>{label}</th>
                ))}
              </tr>
              <tr>
                {shirts.map(([code]) => (
                  <th key={code}>Size</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.id}>
                  <td className="text-center">{index + 1}</td>
                  <td>{row.employeeCode}</td>
                  <td>{row.employeeName}</td>
                  <td>{row.positionName}</td>
                  <td>{row.departmentName}</td>
                  {shirts.map(([code]) => (
                    <td key={code} className="text-center">
                      {row.sizes[code]}
                    </td>
                  ))}
                  <td className="text-center">{row.shirtQuantity}</td>
                  <td className="text-center">{row.bottleQuantity}</td>
                  <td className="text-right tabular-nums">
                    {formatMoney(row.totalPrice)}
                  </td>
                  <td>
                    <PrintSignature
                      name={row.signature}
                      signer={row.employeeName}
                    />
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={9 + shirts.length} className="text-center">
                    ไม่มีรายการในวันนี้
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

export default PrintNewHireIssues;
