import Link from "next/link";
import { ArrowLeft, ArrowRight, BadgeCheck, HelpCircle, Lightbulb } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import {
  PrivacyBlurEditor,
  type PrivacyEditorVariant,
} from "@/components/privacy/PrivacyBlurEditor";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import type { PresetFaqItem } from "@/lib/types";

interface RelatedLinkItem {
  href: string;
  title: string;
  desc: string;
}

interface PrivacyPageShellProps {
  locale: "ko" | "en";
  variant: PrivacyEditorVariant;
  badgeLabel: string;
  h1: string;
  subtitle: string;
  guideHeading: string;
  tips: string[];
  faq: PresetFaqItem[];
  relatedLinks: RelatedLinkItem[];
}

export function PrivacyPageShell({
  locale,
  variant,
  badgeLabel,
  h1,
  subtitle,
  guideHeading,
  tips,
  faq,
  relatedLinks,
}: PrivacyPageShellProps) {
  const isEn = locale === "en";

  const faqJsonLd =
    faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.a,
            },
          })),
        }
      : null;

  return (
    <main
      className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12"
      data-script-isolation={variant === "id-masking" ? "id-masking" : undefined}
    >
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}

      <Link
        href={isEn ? "/en" : "/"}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B7280] transition-colors hover:text-[#3B6EF6]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{isEn ? "Back to All Tools" : "전체 도구 목록으로"}</span>
      </Link>

      <header className="mt-5 mb-7">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-100">
          <BadgeCheck className="h-3.5 w-3.5 text-[#3B6EF6]" />
          <span>{badgeLabel}</span>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
          {h1}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#6B7280] sm:text-base">
          {subtitle}
        </p>
      </header>

      <PrivacyBlurEditor locale={locale} variant={variant} />

      {/* 신분증 가리기(/id-masking) 경로는 민감 서류 보호를 위해 외부 광고/추적 슬롯을 완전히 격리 */}
      {variant !== "id-masking" && (
        <div className="mt-8">
          <AdSlot
            slotId={`privacy-${locale}-${variant}-mid`}
            locale={locale}
            label={isEn ? "Guide section advertisement" : "가이드 영역 광고"}
          />
        </div>
      )}

      {/* 고유 SEO 가이드 */}
      <section
        aria-labelledby="privacy-guide-heading"
        className="mt-8 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Lightbulb className="h-5 w-5" />
          </span>
          <h2
            id="privacy-guide-heading"
            className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl"
          >
            {guideHeading}
          </h2>
        </div>

        <ol className="mt-5 space-y-3.5">
          {tips.map((tip, index) => (
            <li
              key={tip}
              className="flex items-start gap-3.5 rounded-2xl bg-[#F4F6FA] p-4 sm:p-5"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3B6EF6] text-xs font-bold tabular-nums text-white">
                {index + 1}
              </span>
              <p className="text-sm leading-relaxed text-[#111827]/85 sm:text-base">
                {tip}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* FAQ 아코디언 */}
      {faq.length > 0 && (
        <section
          aria-labelledby="privacy-faq-heading"
          className="mt-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="mb-3 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F4F6FA] text-[#111827]">
              <HelpCircle className="h-5 w-5" />
            </span>
            <h2
              id="privacy-faq-heading"
              className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl"
            >
              {isEn ? "Frequently Asked Questions" : "자주 묻는 질문 (FAQ)"}
            </h2>
          </div>

          <FaqAccordion items={faq} />
        </section>
      )}

      {/* 연관 도구 내부 링크 */}
      {relatedLinks.length > 0 && (
        <section className="mt-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-base font-extrabold tracking-tight text-[#111827] sm:text-lg">
            {isEn ? "Related Local Privacy & Photo Tools" : "함께 쓰기 좋은 로컬 사진 도구"}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {relatedLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col justify-between rounded-2xl border border-slate-100 bg-[#F4F6FA]/75 p-4 transition-colors hover:border-[#3B6EF6]/40 hover:bg-blue-50/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#111827] group-hover:text-[#3B6EF6]">
                    {item.title}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#6B7280] transition-transform group-hover:translate-x-0.5 group-hover:text-[#3B6EF6]" />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6B7280]">
                  {item.desc}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
