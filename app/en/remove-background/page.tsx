import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  HelpCircle,
  Lightbulb,
} from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { BackgroundEditor } from "@/components/background/BackgroundEditor";
import { FaqAccordion } from "@/components/seo/FaqAccordion";

const SITE_URL = "https://fitmypix.com";

export const metadata: Metadata = {
  title:
    "Free Local AI Background Remover & Changer (Transparent PNG, Colors, Blur) — Zero Upload",
  description:
    "Remove photo backgrounds to transparent PNG or replace them with solid colors, gradients, portrait blur (bokeh), or your own background photo. 100% private local MODNet AI inside your browser with zero server uploads.",
  alternates: {
    canonical: `${SITE_URL}/en/remove-background`,
    languages: {
      en: `${SITE_URL}/en/remove-background`,
      ko: `${SITE_URL}/remove-background`,
      "x-default": `${SITE_URL}/en/remove-background`,
    },
  },
  openGraph: {
    title:
      "Free AI Background Remover & Changer (Transparent PNG, Blur & Photo BG) | FitMyPix",
    description:
      "100% browser-local AI matting (MODNet Apache 2.0). Keep your original aspect ratio, switch backgrounds instantly, and export clean EXIF-free PNG/JPG.",
    url: `${SITE_URL}/en/remove-background`,
    siteName: "FitMyPix",
    type: "website",
    locale: "en_US",
  },
};

const FAQ_ITEMS = [
  {
    q: "Are my photos ever uploaded to a server when removing the background?",
    a: "Never. The lightweight MODNet FP16 (Apache 2.0) model runs directly inside your browser Web Worker via ONNX Runtime Web (MIT). Zero bytes of your image ever leave your device.",
  },
  {
    q: "Can I download a transparent PNG cutout for thumbnails or presentations?",
    a: "Yes. Select the Transparent tab and click 'Download Transparent PNG' to export a clean alpha-channel PNG ready for slides, stickers, YouTube thumbnails, or design apps.",
  },
  {
    q: "Does it preserve the original aspect ratio for portrait or wide photos?",
    a: "Yes. Unlike fixed passport croppers, this editor keeps your photo's original proportions up to 2048px and applies smart edge-clamped padding for wide or tall ratios so subjects never distort.",
  },
  {
    q: "Can I replace the background directly inside passport or visa resizers too?",
    a: "Yes. Open any official preset page (such as US Visa, UK/EU Passport, or K-ETA) and pick a solid background color right in Step 2 before exporting to exact px, KB, and 300 DPI.",
  },
];

export default function EnRemoveBackgroundPage() {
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
          <span>Transparent PNG · Custom Color · Blur · 0 Bytes Uploaded</span>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
          AI Background Remover &amp; Changer (100% Local)
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#6B7280] sm:text-base">
          Remove backgrounds to transparent PNG or swap in studio colors,
          gradients, DSLR-style background blur, or your own photo—without
          cropping or uploading a single byte to the cloud.
        </p>
      </header>

      <BackgroundEditor locale="en" />

      <div className="mt-8">
        <AdSlot
          slotId="remove-bg-en-mid"
          locale="en"
          label="Background remover guide advertisement"
        />
      </div>

      <section className="mt-8 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Lightbulb className="h-5 w-5" />
          </span>
          <h2 className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl">
            How to Get Clean, Studio-Quality Cutouts Locally
          </h2>
        </div>

        <ol className="mt-5 space-y-3.5">
          {[
            "The first time you load a photo, the compact MODNet FP16 model (~12.4MB) downloads once into your browser cache so future edits run almost instantly.",
            "Choose Transparent mode for clean alpha-channel PNG cutouts ideal for slides, thumbnails, resumes, and creative composites.",
            "Switch between Solid Color (with custom picker), Gradient, Background Blur (4px–28px bokeh), or your own uploaded background photo and toggle Compare Original anytime.",
            "Fine-tune hair edges with the Edge Threshold and Edge Softness sliders, then export a clean EXIF/GPS-free PNG or JPG directly to your device.",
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
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            {
              href: "/en/passport-photo",
              title: "AI Passport Photo Maker",
              desc: "White background & 4×6 print sheet (6 or 8 photos)",
            },
            {
              href: "/en/face-blur",
              title: "Private Face Blur",
              desc: "Auto AI multi-face blur & EXIF removal",
            },
            {
              href: "/en/compress-100kb",
              title: "Compress to 100KB",
              desc: "Exact KB cap with 300 DPI metadata",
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
