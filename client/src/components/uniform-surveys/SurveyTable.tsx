import { Pencil } from "lucide-react";
import { Link } from "react-router";
import DataTable, { type Column } from "@/components/common/DataTable";
import IconButton from "@/components/common/IconButton";
import { formatDate, formatMonths } from "@/utils/date";
import { formatNumber } from "@/utils/money";
import type { UniformSurveyListItem } from "@/types/uniform-surveys";

interface Props {
  surveys: UniformSurveyListItem[];
  onEdit?: (survey: UniformSurveyListItem) => void;
}

export default function SurveyTable({ surveys, onEdit }: Props) {
  const columns: Column<UniformSurveyListItem>[] = [
    {
      header: "ประจำปี",
      cell: (survey) => (
        <Link
          to={`/uniform-surveys/${survey.id}`}
          className="inline-flex min-h-11 items-center font-medium text-navy underline-offset-4 hover:underline"
        >
          {survey.surveyYearBe}
        </Link>
      ),
    },
    {
      header: "ส่งแบบภายใน",
      cell: (survey) => formatDate(survey.returnDueDate),
    },
    {
      header: "สิทธิ",
      cell: (survey) =>
        `อายุงาน ${formatMonths(survey.minServiceMonths)}ขึ้นไป นับถึง ${formatDate(survey.serviceCutoffDate)}`,
    },
    {
      header: "ผู้มีสิทธิ",
      align: "right",
      cell: (survey) => formatNumber(survey.eligibleCount),
    },
    {
      header: "ตอบแล้ว",
      align: "right",
      cell: (survey) => formatNumber(survey.respondedCount),
    },
    {
      header: "รับเสื้อแล้ว",
      align: "right",
      cell: (survey) => formatNumber(survey.receivedCount),
    },
  ];
  if (onEdit) {
    columns.push({
      header: "จัดการ",
      align: "right",
      cell: (survey) => (
        <IconButton
          icon={Pencil}
          label={`แก้ไขรอบปี ${survey.surveyYearBe}`}
          onClick={() => onEdit(survey)}
        />
      ),
    });
  }
  return (
    <DataTable
      caption="รอบสำรวจเสื้อฟอร์ม"
      rows={surveys}
      rowKey={(survey) => survey.id}
      columns={columns}
    />
  );
}
