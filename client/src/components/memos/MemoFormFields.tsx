import { useForm } from "react-hook-form";
import { Navigate } from "react-router";
import Card from "@/components/common/Card";
import FormField from "@/components/common/FormField";
import PageForm from "@/components/common/PageForm";
import Select from "@/components/common/Select";
import { useSaveMemo } from "@/hooks/useMemos";
import { useUnitOptions } from "@/hooks/useOrganization";
import { required } from "@/utils/form";
import type { Memo } from "@/types/memos";
import { type MemoFormValues, toFormValues, toMemoInput } from "./memo-form";
import RequestOptionsField from "./RequestOptionsField";
import UrgencyField from "./UrgencyField";

interface Props {
  memo?: Memo;
  /** สร้างจากรายการเยี่ยมไข้: เติมข้อความตั้งต้นและผูกให้เมื่อบันทึก */
  sickVisitId?: number | null;
  initial?: Partial<MemoFormValues>;
}

export default function MemoFormFields({
  memo,
  sickVisitId = null,
  initial,
}: Props) {
  const save = useSaveMemo(memo?.id);
  const departments = useUnitOptions("departments", memo?.department.id);
  const form = useForm<MemoFormValues>({
    defaultValues: { ...toFormValues(memo), ...initial },
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = form;

  if (save.data) return <Navigate to={`/memos/${save.data.id}`} replace />;

  return (
    <PageForm
      dirty={isDirty}
      pending={save.isPending}
      error={save.error}
      onSubmit={handleSubmit((values) =>
        save.mutate(toMemoInput(values, sickVisitId)),
      )}
    >
      {memo?.reviewedAt && (
        <p className="rounded-control bg-warning-tint px-3 py-2 text-warning">
          Memo นี้ทบทวนแล้ว ถ้าบันทึกการแก้ไขจะต้องทบทวนใหม่
        </p>
      )}
      <Card title="ผู้แจ้งและผู้รับ">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="หน่วยงานผู้แจ้ง"
            error={errors.departmentId?.message}
            hint={
              memo
                ? `เลขที่ ${memo.memoNo} เปลี่ยนหน่วยงานไม่ได้`
                : "ใช้ออกเลขที่ Memo บันทึกแล้วเปลี่ยนไม่ได้"
            }
            required
          >
            {memo ? (
              <input
                className="control"
                value={memo.department.nameTh}
                disabled
              />
            ) : (
              <Select
                key={departments.length}
                placeholder="เลือกหน่วยงาน"
                options={departments}
                {...register("departmentId", {
                  required: "กรุณาเลือกหน่วยงาน",
                })}
              />
            )}
          </FormField>
          <span className="max-sm:hidden" />
          <FormField label="เรียน" error={errors.toText?.message} required>
            <input
              className="control"
              maxLength={500}
              {...register("toText", required("ผู้รับ"))}
            />
          </FormField>
          <FormField label="สำเนาเรียน">
            <input
              className="control"
              maxLength={500}
              {...register("ccText")}
            />
          </FormField>
        </div>
      </Card>
      <Card title="เนื้อหา">
        <div className="space-y-4">
          <FormField label="เรื่อง" error={errors.subject?.message} required>
            <input
              className="control"
              maxLength={300}
              {...register("subject", required("เรื่อง"))}
            />
          </FormField>
          <UrgencyField form={form} />
          <FormField
            label="ข้อความ"
            error={errors.body?.message}
            hint="กระชับ ตรงประเด็น เข้าใจง่าย"
            required
          >
            <textarea
              rows={8}
              maxLength={20000}
              className="control h-auto py-2"
              {...register("body", required("ข้อความ"))}
            />
          </FormField>
          <RequestOptionsField form={form} />
        </div>
      </Card>
    </PageForm>
  );
}
