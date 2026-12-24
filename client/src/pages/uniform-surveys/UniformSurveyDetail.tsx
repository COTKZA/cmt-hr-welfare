import { Printer } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router";
import BackLink from "@/components/common/BackLink";
import ConfirmModal from "@/components/common/ConfirmModal";
import EmptyState from "@/components/common/EmptyState";
import PageHeader from "@/components/common/PageHeader";
import QueryBoundary from "@/components/common/QueryBoundary";
import Tabs from "@/components/common/Tabs";
import EligibleEmployeeFilters from "@/components/uniform-surveys/EligibleEmployeeFilters";
import EligibleEmployeeTable, {
  type ResponseAction,
} from "@/components/uniform-surveys/EligibleEmployeeTable";
import OrderSummaryTable from "@/components/uniform-surveys/OrderSummaryTable";
import ReceiveUniformModal from "@/components/uniform-surveys/ReceiveUniformModal";
import UniformResponseModal from "@/components/uniform-surveys/UniformResponseModal";
import { useCan } from "@/hooks/useAuth";
import {
  useDeleteUniformResponse,
  useEligibleEmployees,
  useUniformSummary,
  useUniformSurvey,
} from "@/hooks/useUniformSurveys";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { buttonClass } from "@/utils/button-class";
import { formatDate, formatMonths } from "@/utils/date";
import { formatNumber } from "@/utils/money";
import type { EligibleEmployee, UniformSurvey } from "@/types/uniform-surveys";

const EmployeesTab = ({ survey }: { survey: UniformSurvey }) => {
  const { values, filtered, setFilter, clearFilters } = useUrlFilters([
    "q",
    "departmentId",
    "status",
  ]);
  const employees = useEligibleEmployees(survey.id, values);
  const remove = useDeleteUniformResponse(survey.id);
  const canManage = useCan()("manageWelfare");
  const [modal, setModal] = useState<{
    type: ResponseAction;
    row: EligibleEmployee;
  } | null>(null);
  const close = () => {
    setModal(null);
    remove.reset();
  };

  return (
    <>
      <EligibleEmployeeFilters
        values={values}
        onChange={setFilter}
        filtered={filtered}
        onClear={clearFilters}
      />
      <QueryBoundary query={employees}>
        {(data) =>
          data.length === 0 ? (
            <EmptyState message="ไม่พบผู้มีสิทธิตามเงื่อนไขนี้" />
          ) : (
            <>
              <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
                <p className="text-muted">
                  พบ {formatNumber(data.length)} คน
                  {!values.departmentId && " เลือกแผนกก่อนจึงจะพิมพ์แบบฟอร์มได้"}
                </p>
                {values.departmentId && (
                  <Link
                    to={`/print/uniform-surveys/${survey.id}?departmentId=${values.departmentId}`}
                    target="_blank"
                    className={buttonClass("secondary")}
                  >
                    <Printer size={18} aria-hidden /> พิมพ์แผนกนี้
                  </Link>
                )}
              </div>
              <EligibleEmployeeTable
                employees={data}
                canManage={canManage}
                onAction={(type, row) => setModal({ type, row })}
              />
            </>
          )
        }
      </QueryBoundary>
      {modal?.type === "answer" && (
        <UniformResponseModal survey={survey} row={modal.row} onClose={close} />
      )}
      {modal?.type === "receive" && (
        <ReceiveUniformModal
          surveyId={survey.id}
          row={modal.row}
          onClose={close}
        />
      )}
      {modal?.type === "delete" && (
        <ConfirmModal
          title="ลบคำตอบ"
          confirmLabel="ลบคำตอบ"
          pending={remove.isPending}
          error={remove.error}
          onConfirm={() =>
            remove.mutate(modal.row.employee.id, { onSuccess: close })
          }
          onClose={close}
        >
          <p>
            ลบเสื้อที่ <strong>{modal.row.employee.name}</strong> เลือกไว้
            สถานะจะกลับเป็นยังไม่ตอบ
          </p>
        </ConfirmModal>
      )}
    </>
  );
};

const SummaryTab = ({ surveyId }: { surveyId: number }) => {
  const summary = useUniformSummary(surveyId);
  return (
    <QueryBoundary query={summary}>
      {(rows) => <OrderSummaryTable rows={rows} />}
    </QueryBoundary>
  );
};

const UniformSurveyDetail = () => {
  const survey = useUniformSurvey(Number(useParams().id));
  const { values, setFilter } = useUrlFilters(["tab"], { tab: "employees" });
  const tab = values.tab === "summary" ? "summary" : "employees";

  return (
    <>
      <BackLink to="/uniform-surveys" label="รอบสำรวจทั้งหมด" />
      <QueryBoundary query={survey}>
        {(data) => (
          <>
            <PageHeader
              title={`เสื้อฟอร์มประจำปี ${data.surveyYearBe}`}
              description={`ส่งแบบตอบกลับภายใน ${formatDate(data.returnDueDate)} ผู้มีสิทธิต้องมีอายุงาน ${formatMonths(data.minServiceMonths)}ขึ้นไป นับถึง ${formatDate(data.serviceCutoffDate)} ได้คนละ ${data.maxShirts} ตัว`}
            />
            <Tabs
              label="ข้อมูลรอบสำรวจ"
              tabs={[
                { value: "employees", label: "รายชื่อ" },
                { value: "summary", label: "สรุปยอดสั่ง" },
              ]}
              value={tab}
              onChange={(value) => setFilter("tab", value)}
            />
            {tab === "employees" ? (
              <EmployeesTab survey={data} />
            ) : (
              <SummaryTab surveyId={data.id} />
            )}
          </>
        )}
      </QueryBoundary>
    </>
  );
};

export default UniformSurveyDetail;
