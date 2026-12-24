import SignatureImage from "@/components/common/SignatureImage";

interface Props {
  name: string | null;
  signer: string;
}

/** ลายเซ็นในช่องตาราง ว่างไว้ให้เซ็นด้วยมือถ้ายังไม่ได้ลงชื่อในระบบ */
export default function PrintSignature({ name, signer }: Props) {
  if (!name) return null;
  return (
    <SignatureImage
      name={name}
      signer={signer}
      className="mx-auto block h-[6.5mm] max-w-full"
    />
  );
}
