import { useParams, useSearchParams } from "react-router";
import QueryBoundary from "@/components/common/QueryBoundary";
import PrintLayout from "@/components/print/PrintLayout";
import PrintSignature from "@/components/print/PrintSignature";
import PrintTable from "@/components/print/PrintTable";
import { useUniformPrint } from "@/hooks/useUniformSurveys";
import { formatLongDate, formatMonths } from "@/utils/date";

/** In paper form order. */
const shirts = [
  ["POLO", "เสื้อ POLO"],
  ["SPORT", "เสื้อ กีฬา"],
  ["SHIRT_M", "เสื้อ Shirt ชาย"],
  ["SHIRT_F", "เสื้อ Shirt หญิง"],
];

function TableHead({ sizes }: { sizes: string[] }) {
  const sizeColumns = shirts.flatMap(([code]) =>
    sizes.map((size) => ({ key: `${code}-${size}`, size })),
  );
  return (
    <>
      <colgroup>
        {[4, 16, 13, 5].map((width) => (
          <col key={width} style={{ width: `${width}%` }} />
        ))}
        {sizeColumns.map(({ key }) => (
          <col key={key} style={{ width: `${51 / sizeColumns.length}%` }} />
        ))}
        <col style={{ width: "11%" }} />
      </colgroup>
      <thead className="shade">
        <tr>
          <th rowSpan={2}>ลำดับ</th>
          <th rowSpan={2}>ชื่อ-สกุล</th>
          <th rowSpan={2}>ตำแหน่ง</th>
          <th className="text-[8pt]">เสื้อ Polo</th>
          {shirts.map(([code, label]) => (
            <th key={code} colSpan={sizes.length}>
              {label}
            </th>
          ))}
          <th rowSpan={2}>ลงชื่อผู้รับ</th>
        </tr>
        <tr className="text-[7pt] whitespace-nowrap">
          <th>Size</th>
          {sizeColumns.map(({ key, size }) => (
            <th key={key}>{size}</th>
          ))}
        </tr>
      </thead>
    </>
  );
}

/** FR-WL-011, by survey and department. */
const PrintUniformSurvey = () => {
  const id = Number(useParams().id);
  const departmentId = Number(useSearchParams()[0].get("departmentId"));
  const print = useUniformPrint(id, departmentId);

  return (
    <QueryBoundary query={print}>
      {({ rows, form, survey, departmentName, sizes }) => {
        const title = form?.titleTh ?? "แบบสำรวจและรับเสื้อฟอร์มพนักงาน";
        return (
          <PrintLayout title={title} orientation="landscape">
            <PrintTable
              form={form}
              header={() => ({
                title: (
                  <>
                    <h1>{title}</h1>
                    <p className="font-semibold">
                      ประจำปี {survey.surveyYearBe} แผนก {departmentName}
                    </p>
                    <p className="font-semibold">
                      ส่งแบบตอบกลับคืนภายในวันที่{" "}
                      {formatLongDate(survey.returnDueDate)}
                    </p>
                  </>
                ),
                bothCompanies: true,
                notes: [
                  `กรุณาเลือกแบบเสื้อและขนาด (Size) โดยกรอกจำนวนตาม Size ที่เลือก (ท่านละ ${survey.maxShirts} ตัว)`,
                  `หมายเหตุ : พนักงานที่มีสิทธิรับเสื้อฟอร์ม ต้องอายุงานครบ ${formatMonths(survey.minServiceMonths)}ขึ้นไป นับจากวันเริ่มงานถึงวันที่ ${formatLongDate(survey.serviceCutoffDate)}`,
                ],
                band: true,
              })}
              head={<TableHead sizes={sizes} />}
              rows={rows}
              rowKey={(row) => row.id}
              rowsPerPage={17}
              rowHeight={8}
              cells={(row, index) => (
                <>
                  <td className="text-center">{row && index + 1}</td>
                  <td>{row?.employeeName}</td>
                  <td>{row?.positionName}</td>
                  <td className="text-center">{row?.poloSize}</td>
                  {shirts.flatMap(([code]) =>
                    sizes.map((size, position) => (
                      <td key={`${code}-${size}`} className="text-center">
                        {row?.quantities[code][position]}
                      </td>
                    )),
                  )}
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

export default PrintUniformSurvey;
