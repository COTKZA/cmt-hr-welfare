import SignatureImage from "@/components/common/SignatureImage";

interface Props {
  name: string | null;
  signer: string;
}

/** ลายเซ็นในช่องตาราง ว่างไว้ให้เซ็นด้วยมือถ้ายังไม่ได้ลงชื่อในระบบ */
export default function PrintSignature({ name, signer }: Props) {
  return (
    <span className="flex h-[8mm] items-center justify-center">
      {name && (
        <SignatureImage name={name} signer={signer} className="h-[8mm]" />
      )}
    </span>
  );
}
