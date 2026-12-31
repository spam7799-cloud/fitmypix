import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BadgeCheck, HelpCircle, Lightbulb } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { PassportPhotoMaker } from "@/components/passport/PassportPhotoMaker";
import { FaqAccordion } from "@/components/seo/FaqAccordion";

const SITE_URL = "https://fitmypix.com";

export const metadata: Metadata = {
  title:
    "Free Passport Photo Cropper & 4×6 Print Sheet (Original BG · Local Browser)",
  description:
    "Keep your original plain-wall background to avoid AI retouching rejection. Auto-crop to US (2×2in), Korea/EU (35×45mm), or 30×40mm specs and export a 300 DPI single JPG + 4×6 print sheet locally in your browser.",
  alternates: {
    canonical: `${SITE_URL}/en/passport-photo`,
    languages: {
      en: `${SITE_URL}/en/passport-photo`,
      ko: `${SITE_URL}/passport-photo`,
      "x-default": `${SITE_URL}/en/passport-photo`,
    },
  },
  openGraph: {
    title: "Free Passport Photo Cropper & 4×6 Print Sheet | FitMyPix",
    description:
      "Your photo files are never uploaded to a server. Original-background official crop guides and 300 DPI 4×6 print sheet export.",
    url: `${SITE_URL}/en/passport-photo`,
    siteName: "FitMyPix",
    type: "website",
    locale: "en_US",
  },
};

const FAQ_ITEMS = [
  {
    q: "Why is AI background replacement disabled on official passport presets?",
    a: "Many official passport and visa authorities reject photos that have been AI-edited or background-replaced. Keeping your original plain-wall background while adjusting crop, pixels, DPI, and 4×6 sheet layout minimizes rejection risk. [Official source verification needed]",
  },
  {
    q: "Can I pick one person out of a group photo to crop to passport size?",
    a: "Yes. Local MediaPipe AI detects face positions in your image. If two or more people appear, simply click the person you want and FitMyPix centers and crops them while keeping the original background.",
  },
  {
    q: "Are my photo files ever uploaded to a server?",
    a: "Your photo files are never uploaded to a server (processed locally in your browser). Face detection, cropping, and 4×6 print sheet export run directly inside your browser.",
  },
  {
    q: "What is included in the 4×6 print sheet download?",
    a: "You get a print-ready 300 DPI 4×6 inch (1800×1200px) JPG layout with thin dashed cut lines: 6 photos (3×2) for US 2×2 inch passports or 8 photos (4×2) for 35×45mm / 30×40mm formats.",
  },
];

export default function EnPassportPhotoPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <Link
        href="/en"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B7280] transition-colors hover:text-[#3B6EF6]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to All Tools</span>
      </Link>

      <header className="mt-5 mb-7">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-100">
          <BadgeCheck className="h-3.5 w-3.5 text-[#3B6EF6]" />
          <span>Original Background Preserved · 4×6 Print Sheet · Browser-Local</span>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
          Passport Photo Cropper &amp; 4×6 Print Sheet
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#6B7280] sm:text-base">
          Keep your original plain-wall background to avoid AI retouching rejection. Auto-crop to US 2×2 inch, Korea/EU 35×45mm, or 30×40mm specs and export a 300 DPI single JPG + 4×6 print sheet locally in your browser.
        </p>
      </header>

      <PassportPhotoMaker locale="en" />

      <div className="mt-8">
        <AdSlot
          slotId="passport-maker-en-mid"
          locale="en"
          label="Passport guide advertisement"
        />
      </div>

      <section className="mt-8 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Lightbulb className="h-5 w-5" />
          </span>
          <h2 className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl">
            How to Pass Official Online Passport Photo Checks
          </h2>
        </div>

        <ol className="mt-5 space-y-3.5">
          {[
            "Take a front-facing portrait in even lighting against a plain wall with minimal shadows, neutral expression, and no eyeglasses for the highest government portal acceptance rate.",
            "Align your crown, eyes, and chin with the toggleable translucent guidelines in Step 2 using smooth drag and zoom controls.",
            "In Step 3, MODNet FP16 (Apache 2.0) separates your portrait locally in a Web Worker and composites a pure #FFFFFF white background (or light blue/gray for resumes and IDs).",
            "Download both an exact 300 DPI single JPG for online portals and a 1800×1200px 4×6 print sheet (6 or 8 photos with dashed cut lines) with EXIF and GPS metadata automatically stripped.",
          ].map((tip, i) => (
            <li
              key={tip}
              className="flex items-start gap-3.5 rounded-2xl bg-[#F4F6FA] p-4 sm:p-5"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3B6EF6] text-xs font-bold tabular-nums text-white">
                {i + 1}
              </span>
              <p className="text-sm leading-relaxed text-[#111827]/85 sm:text-base">
                {tip}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-3 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F4F6FA] text-[#111827]">
            <HelpCircle className="h-5 w-5" />
          </span>
          <h2 className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl">
            Frequently Asked Questions
          </h2>
        </div>
        <FaqAccordion items={FAQ_ITEMS} />
      </section>

      <section className="mt-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-base font-extrabold tracking-tight text-[#111827] sm:text-lg">
          Related Local Photo Tools
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              href: "/en/remove-background",
              title: "AI Background Remover",
              desc: "Keep original ratio · Transparent PNG · Blur · Custom BG",
            },
            {
              href: "/en/ds-160-photo-tool",
              title: "US Visa DS-160 Tool",
              desc: "Exact 600×600px JPEG strictly under 240KB",
            },
            {
              href: "/en/face-blur",
              title: "Private Face Blur",
              desc: "Local AI auto face blur & EXIF removal",
            },
            {
              href: "/en/id-masking",
              title: "ID & Document Redaction",
              desc: "Auto OCR ID/phone redaction & solid black boxes",
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex flex-col justify-between rounded-2xl border border-slate-100 bg-[#F4F6FA]/75 p-4 transition-colors hover:border-[#3B6EF6]/40 hover:bg-blue-50/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#111827] group-hover:text-[#3B6EF6]">
                  {item.title}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#6B7280] group-hover:translate-x-0.5 group-hover:text-[#3B6EF6]" />
              </div>
              <p className="mt-1.5 text-xs text-[#6B7280]">{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
