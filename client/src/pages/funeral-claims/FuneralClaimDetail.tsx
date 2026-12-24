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
import BenefitSummaryModal from "@/components/funeral-claims/BenefitSummaryModal";
import FuneralClaimInfo from "@/components/funeral-claims/FuneralClaimInfo";
import { useCan } from "@/hooks/useAuth";
import {
  useDeleteFuneralClaim,
  useFuneralClaim,
  useUnsettleFuneralClaim,
} from "@/hooks/useFuneralClaims";
import { buttonClass } from "@/utils/button-class";
import { formatDate } from "@/utils/date";
import { formatMoney } from "@/utils/money";
import { funeralClaimStatus } from "@/utils/status";

const FuneralClaimDetail = () => {
  const id = Number(useParams().id);
  const claim = useFuneralClaim(id);
  const remove = useDeleteFuneralClaim();
  const unsettle = useUnsettleFuneralClaim(id);
  const navigate = useNavigate();
  const canManage = useCan()("manageWelfare");
  const [modal, setModal] = useState<"settle" | "unsettle" | "delete" | null>(
    null,
  );
  const close = () => {
    setModal(null);
    remove.reset();
    unsettle.reset();
  };

  return (
    <>
      <BackLink to="/funeral-claims" label="ทะเบียนฌาปนกิจ" />
      <QueryBoundary query={claim}>
        {(data) => (
          <>
            <PageHeader
              title={`ฌาปนกิจลำดับที่ ${data.seqNo}/${data.claimYearBe}`}
              status={funeralClaimStatus[data.status]}
              description={data.employee.name}
              actions={
                canManage && (
                  <>
                    {" "}
                    {data.status === "SETTLED" ? (
                      <Button
                        variant="secondary"
                        onClick={() => setModal("unsettle")}
                      >
                        ยกเลิกการสรุปเงิน
                      </Button>
                    ) : (
                      <>
                        <Button
                          variant="secondary"
                          onClick={() => setModal("delete")}
                        >
                          <Trash2 size={18} aria-hidden /> ลบ
                        </Button>
                        <Link
                          to={`/funeral-claims/${id}/edit`}
                          className={buttonClass("secondary")}
                        >
                          <Pencil size={18} aria-hidden /> แก้ไข
                        </Link>
                        <Button onClick={() => setModal("settle")}>
                          สรุปเงินสวัสดิการ
                        </Button>
                      </>
                    )}
                  </>
                )
              }
            />
            <Card>
              <StatusSteps
                steps={[
                  {
                    label: "ได้รับแจ้ง",
                    detail: formatDate(data.notifiedDate),
                    done: true,
                  },
                  {
                    label: "สรุปเงินสวัสดิการ",
                    detail:
                      data.benefitAmount === null
                        ? null
                        : `${formatMoney(data.benefitAmount)} บาท`,
                    done: data.status === "SETTLED",
                  },
                ]}
              />
            </Card>
            <Card title="รายละเอียด">
              <FuneralClaimInfo claim={data} />
            </Card>
            {modal === "settle" && (
              <BenefitSummaryModal claim={data} onClose={close} />
            )}
            {modal === "unsettle" && (
              <ConfirmModal
                title="ยกเลิกการสรุปเงิน"
                confirmLabel="ยกเลิกการสรุป"
                pending={unsettle.isPending}
                error={unsettle.error}
                onConfirm={() =>
                  unsettle.mutate(undefined, { onSuccess: close })
                }
                onClose={close}
              >
                <p>ยอดเงินที่สรุปไว้จะถูกล้าง รายการจะกลับไปแก้ไขได้ และต้องสรุปเงินใหม่</p>
              </ConfirmModal>
            )}
            {modal === "delete" && (
              <ConfirmModal
                title="ลบรายการฌาปนกิจ"
                confirmLabel="ลบรายการ"
                pending={remove.isPending}
                error={remove.error}
                onConfirm={() =>
                  remove.mutate(id, {
                    onSuccess: () =>
                      void navigate("/funeral-claims", { replace: true }),
                  })
                }
                onClose={close}
              >
                <p>
                  ลบลำดับที่{" "}
                  <strong>
                    {data.seqNo}/{data.claimYearBe}
                  </strong>{" "}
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

export default FuneralClaimDetail;
