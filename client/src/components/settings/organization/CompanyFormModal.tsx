import UnitFormModal, { type UnitFormProps } from "./UnitFormModal";

export default function CompanyFormModal(props: UnitFormProps) {
  return (
    <UnitFormModal
      {...props}
      kind="companies"
      noun="บริษัท"
      codeExample="CMT"
      codeLength={10}
      nameLength={200}
    />
  );
}
