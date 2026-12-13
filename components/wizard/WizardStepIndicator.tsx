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
    <nav aria-label="진행 단계" className="mb-7">
      <ol className="grid grid-cols-3 gap-1.5 rounded-full bg-[#F4F6FA] p-1.5">
        {labels.map((label, idx) => {
          const stepNumber = (idx + 1) as 1 | 2 | 3;
          const isCompleted = currentStep > stepNumber;
          const isCurrent = currentStep === stepNumber;

          return (
            <li
              key={label}
              className={`flex items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-center text-xs font-semibold transition-all sm:text-sm ${
                isCurrent
                  ? "bg-white text-[#111827] shadow-xs"
                  : isCompleted
                    ? "text-[#111827]"
                    : "text-[#6B7280]"
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                  isCurrent
                    ? "bg-[#3B6EF6] text-white"
                    : isCompleted
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 text-[#6B7280]"
                }`}
              >
                {isCompleted ? (
                  <Check className="h-3 w-3" strokeWidth={3} />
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
