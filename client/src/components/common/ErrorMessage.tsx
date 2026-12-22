import { errorMessage } from "@/services/client";

export default function ErrorMessage({ error }: { error: unknown }) {
  if (!error) return null;
  return (
    <p
      role="alert"
      className="rounded-control bg-danger/10 px-3 py-2 text-danger"
    >
      {errorMessage(error)}
    </p>
  );
}
