import { useState } from "react";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import QueryBoundary from "@/components/common/QueryBoundary";
import Select from "@/components/common/Select";
import { useSaveUniformResponse } from "@/hooks/useUniformSurveys";
import { useSizes, useWelfareItems } from "@/hooks/useWelfareItems";
import type { EligibleEmployee, UniformSurvey } from "@/types/uniform-surveys";
import ShirtSizePicker from "./ShirtSizePicker";

interface Props {
  survey: UniformSurvey;
  row: EligibleEmployee;
  onClose: () => void;
}

export default function UniformResponseModal({ survey, row, onClose }: Props) {
  const save = useSaveUniformResponse(survey.id, row.employee.id);
  const items = useWelfareItems();
  const { data: sizes = [] } = useSizes();
  const [quantities, setQuantities] = useState<Record<number, number>>(() =>
    Object.fromEntries(
      row.response?.items.map((item) => [item.variantId, item.quantity]) ?? [],
    ),
  );
  const [poloSizeId, setPoloSizeId] = useState(
    row.response?.poloSize?.id.toString() ?? "",
  );
  const [dirty, setDirty] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  return (
    <FormModal
      title={`เลือกเสื้อ ${row.employee.name}`}
      size="large"
      dirty={dirty}
      pending={save.isPending}
      error={save.error}
      onClose={onClose}
      onSubmit={(event) => {
        event.preventDefault();
        const chosen = Object.entries(quantities);
        if (chosen.length === 0) {
          setProblem("กรุณาเลือกเสื้ออย่างน้อย 1 ตัว");
          return;
        }
        save.mutate(
          {
            poloSizeId: poloSizeId ? Number(poloSizeId) : null,
            items: chosen.map(([variantId, quantity]) => ({
              variantId: Number(variantId),
              quantity,
            })),
          },
          { onSuccess: onClose },
        );
      }}
    >
      <p className="text-muted">
        {[row.departmentName, row.positionName].filter(Boolean).join(" · ")}
      </p>
      <QueryBoundary query={items}>
        {(data) => (
          <ShirtSizePicker
            items={data.filter((item) => item.usedInSurvey && item.isActive)}
            value={quantities}
            max={survey.maxShirts}
            onChange={(value) => {
              setQuantities(value);
              setDirty(true);
              setProblem(null);
            }}
          />
        )}
      </QueryBoundary>
      <FormField
        label="ไซซ์เสื้อ Polo"
        hint='ช่อง "เสื้อ Polo / Size" ช่องแรกในแบบฟอร์ม เว้นว่างได้'
        className="max-w-60"
      >
        <Select
          placeholder="ไม่ระบุ"
          options={sizes
            .filter((size) => size.code !== "FREE")
            .map((size) => ({ value: size.id, label: size.code }))}
          value={poloSizeId}
          onChange={(event) => {
            setPoloSizeId(event.target.value);
            setDirty(true);
          }}
        />
      </FormField>
      {problem && (
        <p role="alert" className="text-danger">
          {problem}
        </p>
      )}
    </FormModal>
  );
}
