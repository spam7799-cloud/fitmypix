import { Check } from "lucide-react";

interface WizardStepIndicatorProps {
  currentStep: 1 | 2 | 3;
  labels: [string, string, string];
}

export function WizardStepIndicator({
  currentStep,
  labels,
}: WizardStepIndicatorProps) {
  return (
    <nav aria-label="진행 단계" className="mb-6">
      <ol className="grid grid-cols-3 gap-2">
        {labels.map((label, idx) => {
          const stepNumber = (idx + 1) as 1 | 2 | 3;
          const isCompleted = currentStep > stepNumber;
          const isCurrent = currentStep === stepNumber;

          return (
            <li
              key={label}
              className={`flex items-center justify-center gap-2 rounded-xl border px-2.5 py-2.5 text-center text-xs font-semibold transition-colors sm:text-sm ${
                isCurrent
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : isCompleted
                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-700"
                    : "border-slate-200 bg-white text-slate-400"
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                  isCurrent
                    ? "bg-blue-600 text-white"
                    : isCompleted
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 text-slate-500"
                }`}
              >
                {isCompleted ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                ) : (
                  stepNumber
                )}
              </span>
              <span className="truncate">{label}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
