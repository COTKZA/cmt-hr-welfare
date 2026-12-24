import SignatureImage from "@/components/common/SignatureImage";

interface Props {
  name: string | null;
  signer: string;
}

/** Empty until signed in the system, so it can be signed by hand. */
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
