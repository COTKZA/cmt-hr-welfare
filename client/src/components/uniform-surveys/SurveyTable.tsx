import { Pencil } from "lucide-react";
import DataTable, { type Column } from "@/components/common/DataTable";
import IconButton from "@/components/common/IconButton";
import RowLink from "@/components/common/RowLink";
import { formatDate, formatMonths } from "@/utils/date";
import type { UniformSurveyListItem } from "@/types/uniform-surveys";
import SurveyProgress from "./SurveyProgress";

interface Props {
  surveys: UniformSurveyListItem[];
  onEdit?: (survey: UniformSurveyListItem) => void;
}

export default function SurveyTable({ surveys, onEdit }: Props) {
  const columns: Column<UniformSurveyListItem>[] = [
    {
      header: "ประจำปี",
      role: "title",
      cell: (survey) => (
        <RowLink to={`/uniform-surveys/${survey.id}`}>
          ปี {survey.surveyYearBe}
        </RowLink>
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
      header: "ตอบแล้ว",
      cell: (survey) => (
        <SurveyProgress
          value={survey.respondedCount}
          total={survey.eligibleCount}
        />
      ),
    },
    {
      header: "รับเสื้อแล้ว",
      cell: (survey) => (
        <SurveyProgress
          value={survey.receivedCount}
          total={survey.eligibleCount}
        />
      ),
    },
  ];
  if (onEdit) {
    columns.push({
      header: "จัดการ",
      role: "actions",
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
