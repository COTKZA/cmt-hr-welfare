import { useForm } from "react-hook-form";
import { Navigate } from "react-router";
import Card from "@/components/common/Card";
import PageForm from "@/components/common/PageForm";
import { useSaveFuneralClaim } from "@/hooks/useFuneralClaims";
import type { FuneralClaim } from "@/types/funeral-claims";
import { type ClaimFormValues, toClaimInput, toFormValues } from "./claim-form";
import BenefitPreview from "./BenefitPreview";
import ClaimDateFields from "./ClaimDateFields";
import DeceasedFields from "./DeceasedFields";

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
      twoColumns
      dirty={form.formState.isDirty}
      pending={save.isPending}
      error={save.error}
      onSubmit={form.handleSubmit((values) =>
        save.mutate(toClaimInput(values)),
      )}
    >
      <Card>
        <div className="space-y-6">
          <section className="space-y-4">
            <h3>ผู้เสียชีวิต</h3>
            <DeceasedFields form={form} />
          </section>
          <section className="space-y-4 border-t border-linen pt-6">
            <h3>วันที่</h3>
            <ClaimDateFields form={form} />
          </section>
        </div>
      </Card>
      <div className="xl:sticky xl:top-8">
        <Card title="ยอดเงินที่ระบบคำนวณ">
          <BenefitPreview form={form} />
        </Card>
      </div>
    </PageForm>
  );
}
