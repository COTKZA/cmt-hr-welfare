import { Controller, useForm } from "react-hook-form";
import DateInput from "@/components/common/DateInput";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import { useSaveUniformSurvey } from "@/hooks/useUniformSurveys";
import { currentYearBe } from "@/utils/date";
import { required } from "@/utils/form";
import type {
  UniformSurvey,
  UniformSurveyInput,
} from "@/types/uniform-surveys";

interface Props {
  survey?: UniformSurvey;
  onClose: () => void;
}

const integerBetween = (min: number, max: number) => (value: number) =>
  (Number.isInteger(value) && value >= min && value <= max) ||
  `กรอกจำนวนเต็ม ${min} ถึง ${max}`;

export default function SurveyFormModal({ survey, onClose }: Props) {
  const save = useSaveUniformSurvey(survey?.id);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<UniformSurveyInput>({
    defaultValues: {
      surveyYearBe: survey?.surveyYearBe ?? currentYearBe(),
      returnDueDate: survey?.returnDueDate ?? "",
      serviceCutoffDate: survey?.serviceCutoffDate ?? "",
      minServiceMonths: survey?.minServiceMonths ?? 12,
      maxShirts: survey?.maxShirts ?? 2,
    },
  });

  return (
    <FormModal
      title={survey ? "แก้ไขรอบสำรวจ" : "สร้างรอบสำรวจ"}
      dirty={isDirty}
      pending={save.isPending}
      error={save.error}
      onClose={onClose}
      onSubmit={handleSubmit((input) =>
        save.mutate(input, { onSuccess: onClose }),
      )}
    >
      <FormField
        label="ประจำปี (พ.ศ.)"
        error={errors.surveyYearBe?.message}
        required
      >
        <input
          type="number"
          min={2500}
          max={2700}
          className="control"
          {...register("surveyYearBe", {
            valueAsNumber: true,
            validate: integerBetween(2500, 2700),
          })}
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          control={control}
          name="returnDueDate"
          rules={required("วันที่ส่งแบบคืน")}
          render={({ field, fieldState }) => (
            <FormField
              label="ส่งแบบตอบกลับภายในวันที่"
              error={fieldState.error?.message}
              required
            >
              <DateInput {...field} />
            </FormField>
          )}
        />
        <Controller
          control={control}
          name="serviceCutoffDate"
          rules={required("วันที่นับอายุงาน")}
          render={({ field, fieldState }) => (
            <FormField
              label="นับอายุงานถึงวันที่"
              error={fieldState.error?.message}
              required
            >
              <DateInput {...field} />
            </FormField>
          )}
        />
        <FormField
          label="อายุงานขั้นต่ำ (เดือน)"
          error={errors.minServiceMonths?.message}
          required
        >
          <input
            type="number"
            min={0}
            max={600}
            className="control"
            {...register("minServiceMonths", {
              valueAsNumber: true,
              validate: integerBetween(0, 600),
            })}
          />
        </FormField>
        <FormField
          label="จำนวนเสื้อต่อคน (ตัว)"
          error={errors.maxShirts?.message}
          required
        >
          <input
            type="number"
            min={1}
            max={20}
            className="control"
            {...register("maxShirts", {
              valueAsNumber: true,
              validate: integerBetween(1, 20),
            })}
          />
        </FormField>
      </div>
    </FormModal>
  );
}
