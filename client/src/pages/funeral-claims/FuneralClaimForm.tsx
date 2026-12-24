import { useParams } from "react-router";
import BackLink from "@/components/common/BackLink";
import EmptyState from "@/components/common/EmptyState";
import PageHeader from "@/components/common/PageHeader";
import QueryBoundary from "@/components/common/QueryBoundary";
import FuneralClaimFormFields from "@/components/funeral-claims/FuneralClaimFormFields";
import { useFuneralClaim } from "@/hooks/useFuneralClaims";

const EditFuneralClaim = ({ id }: { id: number }) => {
  const claim = useFuneralClaim(id);
  return (
    <>
      <BackLink to={`/funeral-claims/${id}`} label="กลับไปที่รายการ" />
      <PageHeader />
      <QueryBoundary query={claim} fresh>
        {(data) =>
          data.status === "SETTLED" ? (
            <EmptyState message="รายการที่สรุปเงินแล้วแก้ไขไม่ได้ ให้ยกเลิกการสรุปก่อน" />
          ) : (
            <FuneralClaimFormFields claim={data} />
          )
        }
      </QueryBoundary>
    </>
  );
};

const FuneralClaimForm = () => {
  const { id } = useParams();
  if (id) return <EditFuneralClaim id={Number(id)} />;
  return (
    <>
      <BackLink to="/funeral-claims" label="ทะเบียนฌาปนกิจ" />
      <PageHeader />
      <FuneralClaimFormFields />
    </>
  );
};

export default FuneralClaimForm;
