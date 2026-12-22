import { useParams, useSearchParams } from "react-router";
import QueryBoundary from "@/components/common/QueryBoundary";
import PrintLayout from "@/components/print/PrintLayout";
import PrintSignature from "@/components/print/PrintSignature";
import { useUniformPrint } from "@/hooks/useUniformSurveys";
import { formatLongDate, formatMonths } from "@/utils/date";

/** แบบเสื้อเรียงตามแบบฟอร์ม */
const shirts = [
  ["POLO", "เสื้อ POLO"],
  ["SPORT", "เสื้อ กีฬา"],
  ["SHIRT_M", "เสื้อ Shirt ชาย"],
  ["SHIRT_F", "เสื้อ Shirt หญิง"],
];

/** FR-WL-011 ตามรอบและแผนก */
const PrintUniformSurvey = () => {
  const id = Number(useParams().id);
  const departmentId = Number(useSearchParams()[0].get("departmentId"));
  const print = useUniformPrint(id, departmentId);

  return (
    <QueryBoundary query={print}>
      {({ rows, form, survey, departmentName, sizes }) => (
        <PrintLayout
          title={form?.titleTh ?? "แบบสำรวจและรับเสื้อฟอร์มพนักงาน"}
          orientation="landscape"
          bothCompanies
          corner={
            <>
              <p>ประจำปี {survey.surveyYearBe}</p>
              <p>แผนก {departmentName}</p>
            </>
          }
          form={form}
        >
          <div className="mb-2 text-center">
            <p>ส่งแบบตอบกลับคืนภายในวันที่ {formatLongDate(survey.returnDueDate)}</p>
            <p>
              กรุณาเลือกแบบเสื้อและขนาด (Size) โดยกรอกจำนวนตาม Size ที่เลือก (ท่านละ{" "}
              {survey.maxShirts} ตัว)
            </p>
            <p>
              หมายเหตุ: พนักงานที่มีสิทธิรับเสื้อฟอร์มต้องอายุงานครบ{" "}
              {formatMonths(survey.minServiceMonths)}ขึ้นไป นับจากวันเริ่มงานถึงวันที่{" "}
              {formatLongDate(survey.serviceCutoffDate)}
            </p>
          </div>
          <table>
            <thead>
              <tr>
                <th rowSpan={2}>ลำดับ</th>
                <th rowSpan={2}>ชื่อ-สกุล</th>
                <th rowSpan={2}>ตำแหน่ง</th>
                <th>เสื้อ Polo</th>
                {shirts.map(([code, label]) => (
                  <th key={code} colSpan={sizes.length}>
                    {label}
                  </th>
                ))}
                <th rowSpan={2}>ลงชื่อผู้รับ</th>
              </tr>
              <tr>
                <th>Size</th>
                {shirts.flatMap(([code]) =>
                  sizes.map((size) => <th key={`${code}-${size}`}>{size}</th>),
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.id}>
                  <td className="text-center">{index + 1}</td>
                  <td>{row.employeeName}</td>
                  <td>{row.positionName}</td>
                  <td className="text-center">{row.poloSize}</td>
                  {shirts.flatMap(([code]) =>
                    row.quantities[code].map((quantity, position) => (
                      <td
                        key={`${code}-${sizes[position]}`}
                        className="text-center"
                      >
                        {quantity}
                      </td>
                    )),
                  )}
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
                  <td
                    colSpan={5 + shirts.length * sizes.length}
                    className="text-center"
                  >
                    ยังไม่มีคำตอบของแผนกนี้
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

export default PrintUniformSurvey;
