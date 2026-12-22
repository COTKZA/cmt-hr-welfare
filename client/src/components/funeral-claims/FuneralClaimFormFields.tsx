import { useForm } from "react-hook-form";
import { Navigate } from "react-router";
import Card from "@/components/common/Card";
import PageForm from "@/components/common/PageForm";
import { useSaveFuneralClaim } from "@/hooks/useFuneralClaims";
import type { FuneralClaim } from "@/types/funeral-claims";
import { type ClaimFormValues, toClaimInput, toFormValues } from "./claim-form";
import DeceasedFields from "./DeceasedFields";
import ServicePeriodFields from "./ServicePeriodFields";

export default function FuneralClaimFormFields({
  claim,
}: {
  claim?: FuneralClaim;
}) {
  const save = useSaveFuneralClaim(claim?.id);
  const form = useForm<ClaimFormValues>({ defaultValues: toFormValues(claim) });

  if (save.data) {
    return <Navigate to={`/funeral-claims/${save.data.id}`} replace />;
  }
  return (
    <PageForm
      dirty={form.formState.isDirty}
      pending={save.isPending}
      error={save.error}
      onSubmit={form.handleSubmit((values) =>
        save.mutate(toClaimInput(values)),
      )}
    >
      <Card title="การแจ้งและผู้เสียชีวิต">
        <DeceasedFields form={form} />
      </Card>
      <Card title="การคำนวณเงินสวัสดิการ">
        <ServicePeriodFields form={form} />
      </Card>
    </PageForm>
  );
}
