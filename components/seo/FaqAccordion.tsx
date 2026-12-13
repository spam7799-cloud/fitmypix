"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { PresetFaqItem } from "@/lib/types";

interface FaqAccordionProps {
  items: PresetFaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleToggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <div className="divide-y divide-slate-100">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `faq-panel-${index}`;
        const buttonId = `faq-button-${index}`;

        return (
          <div key={item.q} className="py-1">
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => handleToggle(index)}
                className="flex w-full items-center justify-between gap-4 py-3.5 text-left text-base font-bold text-slate-900 transition-colors hover:text-blue-600"
              >
                <span className="flex items-start gap-2.5">
                  <span className="mt-0.5 shrink-0 text-sm font-extrabold text-blue-600">
                    Q.
                  </span>
                  <span>{item.q}</span>
                </span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-blue-600" : ""
                  }`}
                />
              </button>
            </h3>

            {/* SEO 크롤러가 모든 답변을 정적 HTML에서 읽을 수 있도록 DOM을 유지하며 grid-rows로 부드럽게 전환 */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                isOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="pb-4 pl-6 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
