import { Plus } from "lucide-react";
import { useState } from "react";
import Button from "@/components/common/Button";
import EmptyState from "@/components/common/EmptyState";
import PageHeader from "@/components/common/PageHeader";
import QueryBoundary from "@/components/common/QueryBoundary";
import SurveyFormModal from "@/components/uniform-surveys/SurveyFormModal";
import SurveyTable from "@/components/uniform-surveys/SurveyTable";
import { useCan } from "@/hooks/useAuth";
import { useUniformSurveys } from "@/hooks/useUniformSurveys";
import type { UniformSurvey } from "@/types/uniform-surveys";

const UniformSurveyList = () => {
  const surveys = useUniformSurveys();
  const canManage = useCan()("manageWelfare");
  const [editing, setEditing] = useState<UniformSurvey | "new" | null>(null);

  return (
    <>
      <PageHeader
        description="ปีละ 1 รอบ กดที่ปีเพื่อบันทึกคำตอบและการรับเสื้อ"
        actions={
          canManage && (
            <Button onClick={() => setEditing("new")}>
              <Plus size={18} aria-hidden /> สร้างรอบสำรวจ
            </Button>
          )
        }
      />
      <QueryBoundary query={surveys}>
        {(data) =>
          data.length === 0 ? (
            <EmptyState message="ยังไม่มีรอบสำรวจ" />
          ) : (
            <SurveyTable
              surveys={data}
              onEdit={canManage ? setEditing : undefined}
            />
          )
        }
      </QueryBoundary>
      {editing && (
        <SurveyFormModal
          survey={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
};

export default UniformSurveyList;
