import { filesService } from "@/services/files.service";

interface Props {
  name: string;
  signer: string;
  className?: string;
}

export default function SignatureImage({
  name,
  signer,
  className = "h-24",
}: Props) {
  return (
    <img
      src={filesService.signatureUrl(name)}
      alt={`ลายเซ็นของ ${signer}`}
      className={`object-contain ${className}`}
    />
  );
}
