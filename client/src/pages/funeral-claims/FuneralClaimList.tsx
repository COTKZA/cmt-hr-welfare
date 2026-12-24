import { Plus, Printer } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import ConfirmModal from "@/components/common/ConfirmModal";
import EmptyState from "@/components/common/EmptyState";
import PageHeader from "@/components/common/PageHeader";
import Pagination from "@/components/common/Pagination";
import QueryBoundary from "@/components/common/QueryBoundary";
import FuneralClaimFilters from "@/components/funeral-claims/FuneralClaimFilters";
import FuneralClaimTable from "@/components/funeral-claims/FuneralClaimTable";
import { useCan } from "@/hooks/useAuth";
import {
  useDeleteFuneralClaim,
  useFuneralClaims,
} from "@/hooks/useFuneralClaims";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { buttonClass } from "@/utils/button-class";
import { currentYearBe } from "@/utils/date";
import type { FuneralClaim } from "@/types/funeral-claims";

const FuneralClaimList = () => {
  const { values, page, filtered, setFilter, setPage, clearFilters } =
    useUrlFilters(["q", "yearBe", "status"]);
  const claims = useFuneralClaims({ ...values, page });
  const remove = useDeleteFuneralClaim();
  const canManage = useCan()("manageWelfare");
  const [deleting, setDeleting] = useState<FuneralClaim | null>(null);
  const close = () => {
    setDeleting(null);
    remove.reset();
  };

  return (
    <>
      <PageHeader
        actions={
          <>
            <Link
              to={`/print/funeral-claims?year=${values.yearBe || currentYearBe()}`}
              target="_blank"
              className={buttonClass("secondary")}
            >
              <Printer size={18} aria-hidden /> พิมพ์ปี{" "}
              {values.yearBe || currentYearBe()}
            </Link>
            {canManage && (
              <Link to="/funeral-claims/new" className={buttonClass()}>
                <Plus size={18} aria-hidden /> สร้างรายการ
              </Link>
            )}
          </>
        }
      />
      <FuneralClaimFilters
        values={values}
        onChange={setFilter}
        filtered={filtered}
        onClear={clearFilters}
      />
      <QueryBoundary query={claims}>
        {(data) =>
          data.total === 0 ? (
            <EmptyState message="ไม่พบรายการฌาปนกิจตามเงื่อนไขนี้" />
          ) : (
            <>
              <FuneralClaimTable
                claims={data.items}
                onDelete={canManage ? setDeleting : undefined}
              />
              <Pagination {...data} onChange={setPage} />
            </>
          )
        }
      </QueryBoundary>
      {deleting && (
        <ConfirmModal
          title="ลบรายการฌาปนกิจ"
          confirmLabel="ลบรายการ"
          pending={remove.isPending}
          error={remove.error}
          onConfirm={() => remove.mutate(deleting.id, { onSuccess: close })}
          onClose={close}
        >
          <p>
            ลบลำดับที่{" "}
            <strong>
              {deleting.seqNo}/{deleting.claimYearBe}
            </strong>{" "}
            ของ {deleting.employee.name} ลบแล้วกู้คืนไม่ได้
          </p>
        </ConfirmModal>
      )}
    </>
  );
};

export default FuneralClaimList;
