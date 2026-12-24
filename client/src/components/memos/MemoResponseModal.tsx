import { Controller, useForm } from "react-hook-form";
import Checkbox from "@/components/common/Checkbox";
import DateInput from "@/components/common/DateInput";
import EmployeeSelect from "@/components/common/EmployeeSelect";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import { useSaveMemoResponse } from "@/hooks/useMemos";
import { fromDateTimeInput, toDateTimeInput, today } from "@/utils/date";
import { emptyToNull, required } from "@/utils/form";
import type { EmployeeSummary } from "@/types/common";
import type { MemoResponse } from "@/types/memos";

interface FormValues {
  relatedPersons: string;
  viaDirect: boolean;
  viaPhone: boolean;
  viaMeeting: boolean;
  viaMorningTalk: boolean;
  viaOther: string;
  informedAt: string;
  otherNote: string;
  handledBy: EmployeeSummary | null;
  handledDate: string;
}

interface Props {
  memoId: number;
  response?: MemoResponse;
  onClose: () => void;
}

export default function MemoResponseModal({
  memoId,
  response,
  onClose,
}: Props) {
  const save = useSaveMemoResponse(memoId, response?.id);
  const {
    register,
    control,
    handleSubmit,
    formState: { isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      relatedPersons: response?.relatedPersons ?? "",
      viaDirect: response?.viaDirect ?? false,
      viaPhone: response?.viaPhone ?? false,
      viaMeeting: response?.viaMeeting ?? false,
      viaMorningTalk: response?.viaMorningTalk ?? false,
      viaOther: response?.viaOther ?? "",
      informedAt: toDateTimeInput(response?.informedAt ?? null),
      otherNote: response?.otherNote ?? "",
      handledBy: response?.handledBy ?? null,
      handledDate: response?.handledDate ?? today(),
    },
  });

  const submit = handleSubmit(({ handledBy, ...values }) =>
    save.mutate(
      {
        ...values,
        relatedPersons: emptyToNull(values.relatedPersons),
        viaOther: emptyToNull(values.viaOther),
        otherNote: emptyToNull(values.otherNote),
        informedAt: fromDateTimeInput(values.informedAt),
        handledById: handledBy!.id,
      },
      { onSuccess: onClose },
    ),
  );

  return (
    <FormModal
      title={response ? "แก้ไขการตอบกลับ" : "บันทึกการตอบกลับ"}
      size="large"
      dirty={isDirty}
      pending={save.isPending}
      error={save.error}
      onClose={onClose}
      onSubmit={submit}
    >
      <FormField label="ผู้ที่เกี่ยวข้อง">
        <textarea
          rows={2}
          maxLength={1000}
          className="control h-auto py-2"
          placeholder="เช่น หัวหน้าแผนก, ฝ่ายบัญชี"
          {...register("relatedPersons")}
        />
      </FormField>
      <fieldset>
        <legend className="mb-1 font-medium">แจ้งให้ผู้เกี่ยวข้องทราบแล้วโดย</legend>
        <div className="flex flex-wrap gap-2">
          <Checkbox label="บอกกล่าวโดยตรง" {...register("viaDirect")} />
          <Checkbox label="ทางโทรศัพท์" {...register("viaPhone")} />
          <Checkbox label="การประชุมชี้แจง" {...register("viaMeeting")} />
          <Checkbox label="Morning Talk" {...register("viaMorningTalk")} />
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="ช่องทางอื่นๆ">
          <input
            className="control"
            placeholder="เช่น อีเมล, ไลน์กลุ่ม"
            maxLength={200}
            {...register("viaOther")}
          />
        </FormField>
        <FormField label="แจ้งเมื่อวันที่และเวลา">
          <input
            type="datetime-local"
            className="control"
            {...register("informedAt")}
          />
        </FormField>
      </div>
      <FormField label="อื่นๆ">
        <textarea
          rows={2}
          maxLength={1000}
          className="control h-auto py-2"
          {...register("otherNote")}
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="handledBy"
          rules={{ required: "กรุณาเลือกผู้ดำเนินการ" }}
          render={({ field: { value, onChange, onBlur }, fieldState }) => (
            <FormField
              label="ผู้แจ้ง / ผู้ดำเนินการ"
              error={fieldState.error?.message}
              required
            >
              <EmployeeSelect
                value={value}
                onChange={onChange}
                onBlur={onBlur}
              />
            </FormField>
          )}
        />
        <Controller
          control={control}
          name="handledDate"
          rules={required("วันที่ดำเนินการ")}
          render={({ field, fieldState }) => (
            <FormField
              label="วันที่ดำเนินการ"
              error={fieldState.error?.message}
              required
            >
              <DateInput {...field} />
            </FormField>
          )}
        />
      </div>
    </FormModal>
  );
}
