import { type UseFormReturn, useFormState, useWatch } from "react-hook-form";
import Checkbox from "@/components/common/Checkbox";
import FormField from "@/components/common/FormField";
import { required } from "@/utils/form";
import type { MemoFormValues } from "./memo-form";

/** Paper form section "จึงเรียนมาเพื่อทราบ และ ...". Options needing details expand in place. */
export default function RequestOptionsField({
  form,
}: {
  form: UseFormReturn<MemoFormValues>;
}) {
  const { control, register } = form;
  // `form` keeps a stable identity, so subscribe through the hook to re-render on errors.
  const { errors } = useFormState({ control });
  const [reqContact, reqReturn, reqInform] = useWatch({
    control,
    name: ["reqContact", "reqReturn", "reqInform"],
  });

  return (
    <fieldset>
      <legend className="font-semibold">จึงเรียนมาเพื่อทราบ และ</legend>
      <p className="mb-3 text-sm text-muted">เลือกได้หลายข้อ หรือไม่เลือกก็ได้</p>
      <div className="grid items-start gap-2 sm:grid-cols-2 xl:grid-cols-1 [&>.choice]:w-full">
        <Checkbox label="โปรดจัดการ" {...register("reqHandle")} />
        <Checkbox label="โปรดเก็บเข้าแฟ้ม" {...register("reqFile")} />
        <Checkbox label="เพื่อการอนุมัติของท่าน" {...register("reqApproval")} />
        <Checkbox label="ขอความคิดเห็นจากท่าน" {...register("reqComment")} />
        <div className="grid gap-3">
          <Checkbox
            label="โปรดติดต่อข้าพเจ้าภายในเวลา"
            {...register("reqContact")}
          />
          {reqContact && (
            <FormField
              label="เวลา"
              error={errors.contactByTime?.message}
              className="mb-2 pl-8"
              required
            >
              <input
                type="time"
                className="control"
                {...register("contactByTime", required("เวลา"))}
              />
            </FormField>
          )}
        </div>
        <div className="grid gap-3">
          <Checkbox label="ส่งสิ่งของคืนด้วย" {...register("reqReturn")} />
          {reqReturn && (
            <FormField
              label="สิ่งที่ให้ส่งคืน"
              error={errors.returnItem?.message}
              className="mb-2 pl-8"
              required
            >
              <input
                className="control"
                placeholder="เช่น ใบเสร็จรับเงินตัวจริง"
                maxLength={200}
                {...register("returnItem", required("สิ่งที่ให้ส่งคืน"))}
              />
            </FormField>
          )}
        </div>
        <div className="grid gap-3">
          <Checkbox label="แจ้งให้ผู้ที่เกี่ยวข้องทราบ" {...register("reqInform")} />
          {reqInform && (
            <FormField
              label="ภายในวันที่และเวลา"
              error={errors.informByAt?.message}
              className="mb-2 pl-8"
              required
            >
              <input
                type="datetime-local"
                className="control"
                {...register("informByAt", required("วันที่และเวลา"))}
              />
            </FormField>
          )}
        </div>
      </div>
    </fieldset>
  );
}
