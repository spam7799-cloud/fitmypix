import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Cpu,
  Globe,
  Lock,
  Mail,
  ShieldCheck,
  Terminal,
} from "lucide-react";

const SITE_URL = "https://fitmypix.com";

export const metadata: Metadata = {
  title: "About FitMyPix — 100% Local Browser Photo Resizer (Zero Server Uploads)",
  description:
    "Learn how FitMyPix formats passport, visa (DS-160, UK/EU, India, K-ETA), and strict KB-limited photos 100% locally inside your browser with zero server uploads.",
  alternates: {
    canonical: `${SITE_URL}/en/about`,
    languages: {
      en: `${SITE_URL}/en/about`,
      ko: `${SITE_URL}/about`,
      "x-default": `${SITE_URL}/en/about`,
    },
  },
  openGraph: {
    title: "About FitMyPix — 100% Local Browser Photo Tool",
    description:
      "Built by an independent developer to solve strict passport, visa, and KB photo requirements with 0 bytes uploaded to external servers.",
    url: `${SITE_URL}/en/about`,
    siteName: "FitMyPix",
    type: "website",
    locale: "en_US",
  },
};

export default function EnAboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/en"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B7280] transition-colors hover:text-[#3B6EF6]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>

      {/* v1.4 Dark Glow Hero Header Card */}
      <section className="hero-dark-glow relative mt-6 overflow-hidden rounded-3xl p-7 text-white shadow-sm sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-indigo-500/25 blur-3xl"
        />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 backdrop-blur-md">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>0 Bytes Uploaded · 100% Local Browser Processing</span>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            About FitMyPix
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-indigo-100/85 sm:text-base">
            A free, privacy-first web utility that formats passport photos, visa
            applications, exam portraits, and iPhone HEIC files to exact pixel
            and kilobyte requirements—entirely inside your browser.
          </p>
        </div>
      </section>

      <article className="mt-6 space-y-6">
        {/* 1. Why FitMyPix Exists */}
        <section className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm sm:p-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-[#3B6EF6]">
              <Lock className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl">
              1. Why We Built FitMyPix
            </h2>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-[#6B7280] sm:text-base">
            Online government, visa, and exam portals enforce strict, unforgiving
            photo specifications—exact square or portrait pixel ratios, 300 DPI
            metadata, and tight file-size caps like 20KB, 50KB, 100KB, or 240KB.
            Meanwhile, most free online resizers require uploading sensitive
            passport or ID photos to unknown remote servers, leaving users unsure
            where their biometric portraits are stored.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#6B7280] sm:text-base">
            FitMyPix was created and is maintained by an independent solo
            developer to solve both problems at once: fast, accurate preset
            formatting with zero server-side file storage and no account sign-up.
          </p>
        </section>

        {/* 2. Technical Zero-Upload Architecture */}
        <section className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm sm:p-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Cpu className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl">
              2. Technical Privacy Architecture (0 Bytes Uploaded)
            </h2>
          </div>

          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#6B7280] sm:text-base">
            <li className="rounded-2xl bg-[#F4F6FA] p-4">
              <strong className="text-[#111827]">
                Client-Side HTML5 Canvas Cropping:
              </strong>{" "}
              Images are cropped and resized directly inside your browser&apos;s
              local memory to exact official dimensions (such as 600×600px for US
              DS-160 or 600×750px for UK/EU passports).
            </li>
            <li className="rounded-2xl bg-[#F4F6FA] p-4">
              <strong className="text-[#111827]">
                9-Step Binary Search Compression &amp; 300 DPI Patching:
              </strong>{" "}
              A 9-step binary search automatically locates the highest JPEG
              quality that stays strictly below the target KB limit and embeds
              300 DPI metadata into the JFIF header.
            </li>
            <li className="rounded-2xl bg-[#F4F6FA] p-4">
              <strong className="text-[#111827]">
                Local Browser HEIC Decoding:
              </strong>{" "}
              When you select an iPhone <code>.heic</code> or <code>.heif</code>{" "}
              file, a lightweight decoder loads on demand inside your browser tab
              so conversion finishes locally without touching any external server.
            </li>
          </ul>

          <div className="mt-5 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5">
            <p className="flex items-center gap-2 text-sm font-bold text-[#111827]">
              <Terminal className="h-4 w-4 text-[#3B6EF6]" />
              How to Verify Zero Uploads Yourself
            </p>
            <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-[#374151] sm:text-sm">
              <li>
                Open your browser&apos;s Developer Tools (<code>F12</code> or{" "}
                <code>Ctrl+Shift+I</code> / <code>Cmd+Option+I</code>) and switch
                to the <strong>Network</strong> tab.
              </li>
              <li>
                Clear the log, then select a photo on FitMyPix and complete crop,
                compression, and download.
              </li>
              <li>
                You will see zero <code>POST</code> or <code>PUT</code> upload
                requests sending your image to any server. You can even disconnect
                your internet after loading the page and the converter continues
                working offline.
              </li>
            </ol>
          </div>
        </section>

        {/* 3. Supported Specifications & Operating Principles */}
        <section className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm sm:p-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <Globe className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl">
              3. Supported Specifications &amp; Core Principles
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-[#F4F6FA] p-4">
              <p className="text-xs font-semibold text-[#6B7280]">
                English (/en)
              </p>
              <p className="mt-1 text-lg font-extrabold text-[#111827]">
                10 Presets
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                US Visa DS-160, UK/EU, Canada &amp; India Visa, K-ETA, 20KB /
                50KB / 100KB Compressors, HEIC to JPG
              </p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-[#F4F6FA] p-4">
              <p className="text-xs font-semibold text-[#6B7280]">Korean (/)</p>
              <p className="mt-1 text-lg font-extrabold text-[#111827]">
                15 Presets
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                Gov24 Passport &amp; ID, Q-Net, Civil Service, Resume, K-ETA,
                Korea Visa, Insurance Receipts, HEIC to JPG
              </p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-[#F4F6FA] p-4">
              <p className="text-xs font-semibold text-[#6B7280]">
                Simplified Chinese (/zh)
              </p>
              <p className="mt-1 text-lg font-extrabold text-[#111827]">
                8 Presets
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                China Passport &amp; 1-Inch ID, US / UK / Korea Visa, K-ETA,
                100KB Compressor, HEIC to JPG
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#6B7280] sm:text-base">
            FitMyPix operates under three simple principles:{" "}
            <strong className="text-[#111827]">
              no sign-up, no watermarks, and zero server uploads
            </strong>
            . Official portal rules are reviewed regularly to keep presets
            accurate.
          </p>
        </section>

        {/* 4. Contact */}
        <section className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm sm:p-9">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Mail className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl">
              4. Official Contact
            </h2>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-[#6B7280] sm:text-base">
            Have a preset request, specification update, or bug report? Reach us
            anytime at our official contact email:
          </p>
          <p className="mt-3 text-sm font-bold text-[#111827] sm:text-base">
            Email:{" "}
            <a
              href="mailto:contact@fitmypix.com"
              className="text-[#3B6EF6] underline underline-offset-2 hover:text-[#2554D6]"
            >
              contact@fitmypix.com
            </a>
          </p>
        </section>
      </article>
    </main>
  );
}
