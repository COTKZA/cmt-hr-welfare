import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import BackLink from "@/components/common/BackLink";
import Button from "@/components/common/Button";
import Card from "@/components/common/Card";
import ConfirmModal from "@/components/common/ConfirmModal";
import QueryBoundary from "@/components/common/QueryBoundary";
import StatusBadge from "@/components/common/StatusBadge";
import BenefitSummaryModal from "@/components/funeral-claims/BenefitSummaryModal";
import FuneralClaimInfo from "@/components/funeral-claims/FuneralClaimInfo";
import { useCan } from "@/hooks/useAuth";
import {
  useDeleteFuneralClaim,
  useFuneralClaim,
  useUnsettleFuneralClaim,
} from "@/hooks/useFuneralClaims";
import { buttonClass } from "@/utils/button-class";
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
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={funeralClaimStatus[data.status]} />
              {canManage && (
                <div className="ml-auto flex flex-wrap gap-3">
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
                        ลบ
                      </Button>
                      <Link
                        to={`/funeral-claims/${id}/edit`}
                        className={buttonClass("secondary")}
                      >
                        แก้ไข
                      </Link>
                      <Button onClick={() => setModal("settle")}>
                        สรุปเงินสวัสดิการ
                      </Button>
                    </>
                  )}
                </div>
              )}
            </div>
            <Card title={`ลำดับที่ ${data.seqNo} ปี ${data.claimYearBe}`}>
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
