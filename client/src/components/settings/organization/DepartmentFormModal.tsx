import UnitFormModal, { type UnitFormProps } from "./UnitFormModal";

export default function DepartmentFormModal(props: UnitFormProps) {
  return (
    <UnitFormModal
      {...props}
      kind="departments"
      noun="แผนก"
      codeExample="ACF"
      codeLength={20}
      nameLength={150}
      codeHint={
        props.unit
          ? "เลขที่ Memo ทุกใบของแผนกนี้จะเปลี่ยนตามรหัสใหม่"
          : "ใช้เป็นส่วนหน้าของเลขที่ Memo"
      }
    />
  );
}
