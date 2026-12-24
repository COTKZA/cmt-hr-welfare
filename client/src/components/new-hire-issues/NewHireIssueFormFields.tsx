import { Controller, useForm } from "react-hook-form";
import { Navigate } from "react-router";
import Card from "@/components/common/Card";
import DateInput from "@/components/common/DateInput";
import EmployeeSelect from "@/components/common/EmployeeSelect";
import FormField from "@/components/common/FormField";
import PageForm from "@/components/common/PageForm";
import { useSaveNewHireIssue } from "@/hooks/useNewHireIssues";
import { required } from "@/utils/form";
import type { NewHireIssue } from "@/types/new-hire-issues";
import type { WelfareItem } from "@/types/welfare-items";
import { type IssueFormValues, toFormValues } from "./issue-form";
import IssueItemRows from "./IssueItemRows";

interface Props {
  issue?: NewHireIssue;
  items: WelfareItem[];
}

export default function NewHireIssueFormFields({ issue, items }: Props) {
  const save = useSaveNewHireIssue(issue?.id);
  const form = useForm<IssueFormValues>({
    defaultValues: toFormValues(
      issue,
      (variantId) =>
        items.find((item) => item.variants.some((v) => v.id === variantId))?.id,
    ),
  });

  if (save.data) {
    return <Navigate to={`/new-hire-issues/${save.data.id}`} replace />;
  }
  return (
    <PageForm
      dirty={form.formState.isDirty}
      pending={save.isPending}
      error={save.error}
      onSubmit={form.handleSubmit((values) =>
        save.mutate({
          issueDate: values.issueDate,
          employeeId: values.employee!.id,
          items: values.items.map(({ variantId, quantity }) => ({
            variantId: Number(variantId),
            quantity,
          })),
        }),
      )}
    >
      <Card title="ผู้เบิก">
        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            control={form.control}
            name="employee"
            rules={{ required: "กรุณาเลือกพนักงาน" }}
            render={({ field: { value, onChange, onBlur }, fieldState }) => (
              <FormField
                label="พนักงาน"
                error={fieldState.error?.message}
                hint="เบิกสิทธิพนักงานใหม่ได้คนละ 1 ครั้ง"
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
            control={form.control}
            name="issueDate"
            rules={required("วันที่")}
            render={({ field, fieldState }) => (
              <FormField label="วันที่" error={fieldState.error?.message} required>
                <DateInput {...field} />
              </FormField>
            )}
          />
        </div>
      </Card>
      <Card title="รายการที่เบิก">
        <IssueItemRows
          form={form}
          items={items}
          savedPrices={
            new Map(
              issue?.items.map((item) => [item.variantId, item.unitPrice]),
            )
          }
        />
      </Card>
    </PageForm>
  );
}
