import { Plus } from "lucide-react";
import { useState } from "react";
import Button from "@/components/common/Button";
import PageHeader from "@/components/common/PageHeader";
import QueryBoundary from "@/components/common/QueryBoundary";
import RateFormModal from "@/components/settings/funeral-rates/RateFormModal";
import RateTable from "@/components/settings/funeral-rates/RateTable";
import RelationshipFormModal from "@/components/settings/funeral-rates/RelationshipFormModal";
import RelationshipTable from "@/components/settings/funeral-rates/RelationshipTable";
import { useCan } from "@/hooks/useAuth";
import { useFuneralRates, useRelationships } from "@/hooks/useFuneralClaims";
import type { FuneralRate, Relationship } from "@/types/funeral-claims";

type OpenModal =
  | { type: "rate"; rate?: FuneralRate }
  | { type: "relationship"; relationship?: Relationship };

const FuneralRateSettings = () => {
  const rates = useFuneralRates();
  const relationships = useRelationships();
  const canManage = useCan()("manageSettings");
  const [modal, setModal] = useState<OpenModal | null>(null);
  const close = () => setModal(null);

  return (
    <>
      <PageHeader description="ระบบใช้อัตราเงินเสนอยอดให้ตอนสรุปรายการฌาปนกิจ" />
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2>อัตราเงิน</h2>
          {canManage && (
            <Button
              disabled={!relationships.data}
              onClick={() => setModal({ type: "rate" })}
            >
              <Plus size={18} aria-hidden /> เพิ่มอัตราเงิน
            </Button>
          )}
        </div>
        <QueryBoundary query={rates}>
          {(data) => (
            <RateTable
              rates={data}
              onEdit={
                canManage
                  ? (rate) => setModal({ type: "rate", rate })
                  : undefined
              }
            />
          )}
        </QueryBoundary>
      </section>
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2>ความสัมพันธ์</h2>
          {canManage && (
            <Button
              variant="secondary"
              onClick={() => setModal({ type: "relationship" })}
            >
              <Plus size={18} aria-hidden /> เพิ่มความสัมพันธ์
            </Button>
          )}
        </div>
        <QueryBoundary query={relationships}>
          {(data) => (
            <RelationshipTable
              relationships={data}
              onEdit={
                canManage
                  ? (relationship) =>
                      setModal({ type: "relationship", relationship })
                  : undefined
              }
            />
          )}
        </QueryBoundary>
      </section>
      {modal?.type === "rate" && relationships.data && (
        <RateFormModal
          rate={modal.rate}
          relationships={relationships.data}
          onClose={close}
        />
      )}
      {modal?.type === "relationship" && (
        <RelationshipFormModal
          relationship={modal.relationship}
          onClose={close}
        />
      )}
    </>
  );
};

export default FuneralRateSettings;
