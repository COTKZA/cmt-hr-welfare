import UnitFormModal, { type UnitFormProps } from "./UnitFormModal";

export default function PositionFormModal(props: UnitFormProps) {
  return (
    <UnitFormModal
      {...props}
      kind="positions"
      noun="ตำแหน่ง"
      codeLength={20}
      nameLength={150}
    />
  );
}
