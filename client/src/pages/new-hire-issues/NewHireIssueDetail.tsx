import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import BackLink from "@/components/common/BackLink";
import Button from "@/components/common/Button";
import Card from "@/components/common/Card";
import ConfirmModal from "@/components/common/ConfirmModal";
import PageHeader from "@/components/common/PageHeader";
import QueryBoundary from "@/components/common/QueryBoundary";
import StatusSteps from "@/components/common/StatusSteps";
import NewHireIssueInfo from "@/components/new-hire-issues/NewHireIssueInfo";
import ReceiveIssueModal from "@/components/new-hire-issues/ReceiveIssueModal";
import { useCan } from "@/hooks/useAuth";
import {
  useDeleteNewHireIssue,
  useNewHireIssue,
} from "@/hooks/useNewHireIssues";
import { buttonClass } from "@/utils/button-class";
import { formatDate, formatDateTime } from "@/utils/date";
import { newHireIssueStatus } from "@/utils/status";

const NewHireIssueDetail = () => {
  const id = Number(useParams().id);
  const issue = useNewHireIssue(id);
  const remove = useDeleteNewHireIssue();
  const navigate = useNavigate();
  const canManage = useCan()("manageWelfare");
  const [modal, setModal] = useState<"receive" | "delete" | null>(null);
  const close = () => {
    setModal(null);
    remove.reset();
  };

  return (
    <>
      <BackLink to="/new-hire-issues" label="รายการเบิก" />
      <QueryBoundary query={issue}>
        {(data) => (
          <>
            <PageHeader
              title={data.employee.name}
              status={newHireIssueStatus[data.status]}
              description="ของสำหรับพนักงานเริ่มงานใหม่"
              actions={
                canManage &&
                data.status === "WAITING_RECEIPT" && (
                  <>
                    {" "}
                    <Button
                      variant="secondary"
                      onClick={() => setModal("delete")}
                    >
                      <Trash2 size={18} aria-hidden /> ลบ
                    </Button>
                    <Link
                      to={`/new-hire-issues/${id}/edit`}
                      className={buttonClass("secondary")}
                    >
                      <Pencil size={18} aria-hidden /> แก้ไข
                    </Link>
                    <Button onClick={() => setModal("receive")}>
                      ลงชื่อรับของ
                    </Button>
                  </>
                )
              }
            />
            <Card>
              <StatusSteps
                steps={[
                  {
                    label: "สร้างรายการเบิก",
                    detail: formatDate(data.issueDate),
                    done: true,
                  },
                  {
                    label: "ลงชื่อรับของ",
                    detail: data.receivedAt && formatDateTime(data.receivedAt),
                    done: data.receivedAt !== null,
                  },
                ]}
              />
            </Card>
            <Card>
              <NewHireIssueInfo issue={data} />
            </Card>
            {modal === "receive" && (
              <ReceiveIssueModal issue={data} onClose={close} />
            )}
            {modal === "delete" && (
              <ConfirmModal
                title="ลบรายการเบิก"
                confirmLabel="ลบรายการ"
                pending={remove.isPending}
                error={remove.error}
                onConfirm={() =>
                  remove.mutate(id, {
                    onSuccess: () =>
                      void navigate("/new-hire-issues", { replace: true }),
                  })
                }
                onClose={close}
              >
                <p>
                  ลบรายการเบิกของ <strong>{data.employee.name}</strong>{" "}
                  ลบแล้วกู้คืนไม่ได้
                </p>
              </ConfirmModal>
            )}
          </>
        )}
      </QueryBoundary>
    </>
  );
};

export default NewHireIssueDetail;
