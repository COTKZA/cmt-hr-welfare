import { type UseFormReturn, useFormState, useWatch } from "react-hook-form";
import Checkbox from "@/components/common/Checkbox";
import FormField from "@/components/common/FormField";
import { required } from "@/utils/form";
import type { MemoFormValues } from "./memo-form";

/** ช่อง "จึงเรียนมาเพื่อทราบ และ ..." เลือกได้หลายช่อง บางช่องต้องระบุเพิ่ม */
export default function RequestOptionsField({
  form,
}: {
  form: UseFormReturn<MemoFormValues>;
}) {
  const { control, register } = form;
  // อ่านผ่าน hook เพราะ form เป็น object เดิมเสมอ component นี้จึงไม่ render ใหม่เมื่อเกิด error
  const { errors } = useFormState({ control });
  const [reqContact, reqReturn, reqInform] = useWatch({
    control,
    name: ["reqContact", "reqReturn", "reqInform"],
  });

  return (
    <fieldset className="space-y-2">
      <legend className="mb-1 font-medium">จึงเรียนมาเพื่อทราบ และ</legend>
      <div className="grid gap-x-6 sm:grid-cols-2">
        <Checkbox label="โปรดจัดการ" {...register("reqHandle")} />
        <Checkbox label="โปรดเก็บเข้าแฟ้ม" {...register("reqFile")} />
        <Checkbox label="เพื่อการอนุมัติของท่าน" {...register("reqApproval")} />
        <Checkbox label="ขอความคิดเห็นจากท่าน" {...register("reqComment")} />
        <Checkbox label="โปรดติดต่อข้าพเจ้าภายในเวลา" {...register("reqContact")} />
        <Checkbox label="ส่งสิ่งของคืนด้วย" {...register("reqReturn")} />
        <Checkbox label="แจ้งให้ผู้ที่เกี่ยวข้องทราบ" {...register("reqInform")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {reqContact && (
          <FormField
            label="ติดต่อกลับภายในเวลา"
            error={errors.contactByTime?.message}
            required
          >
            <input
              type="time"
              className="control"
              {...register("contactByTime", required("เวลา"))}
            />
          </FormField>
        )}
        {reqReturn && (
          <FormField
            label="สิ่งที่ให้ส่งคืน"
            error={errors.returnItem?.message}
            required
          >
            <input
              className="control"
              maxLength={200}
              {...register("returnItem", required("สิ่งที่ให้ส่งคืน"))}
            />
          </FormField>
        )}
        {reqInform && (
          <FormField
            label="แจ้งภายในวันที่และเวลา"
            error={errors.informByAt?.message}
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
    </fieldset>
  );
}
