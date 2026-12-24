import { Check } from "lucide-react";

export interface Step {
  label: string;
  /** ใครทำ เมื่อไร หรือยอดเท่าไร */
  detail?: string | null;
  done: boolean;
}

/** เอกสารผ่านขั้นไหนมาแล้ว และรอขั้นไหนอยู่ */
export default function StatusSteps({ steps }: { steps: Step[] }) {
  const current = steps.findIndex((step) => !step.done);
  return (
    <ol className="flex gap-x-3 gap-y-4 max-sm:flex-col">
      {steps.map((step, index) => {
        const isCurrent = index === current;
        return (
          <li
            key={step.label}
            aria-current={isCurrent ? "step" : undefined}
            className="flex flex-1 gap-3"
          >
            <span
              className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold ${step.done ? "border-success bg-success text-white" : isCurrent ? "border-brass bg-brass-tint text-brass-dark" : "border-linen-dark text-muted"}`}
            >
              {step.done ? <Check size={16} aria-hidden /> : index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex min-h-8 items-center gap-3">
                <span
                  className={
                    step.done || isCurrent ? "font-medium" : "text-muted"
                  }
                >
                  {step.label}
                  <span className="sr-only">{step.done ? " เสร็จแล้ว" : ""}</span>
                </span>
                {index < steps.length - 1 && (
                  <span
                    aria-hidden
                    className={`h-0.5 flex-1 max-sm:hidden ${step.done ? "bg-success" : "bg-linen"}`}
                  />
                )}
              </p>
              <p className="text-sm whitespace-pre-line text-muted">
                {step.detail ?? (isCurrent ? "รอดำเนินการ" : "")}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
