import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const SITE_URL = "https://fitmypix.com";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service for using the FitMyPix browser-local photo resizing, cropping, and compression web utility.",
  alternates: {
    canonical: `${SITE_URL}/en/terms`,
    languages: {
      en: `${SITE_URL}/en/terms`,
      ko: `${SITE_URL}/terms`,
      "x-default": `${SITE_URL}/en/terms`,
    },
  },
  openGraph: {
    title: "Terms of Service | FitMyPix",
    description:
      "Terms of Service for the FitMyPix browser-local photo resizing and compression utility.",
    url: `${SITE_URL}/en/terms`,
    siteName: "FitMyPix",
    type: "website",
    locale: "en_US",
  },
};

export default function EnTermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/en"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B7280] transition-colors hover:text-[#3B6EF6]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>

      <article className="mt-6 rounded-3xl border border-slate-100 bg-white p-7 shadow-sm sm:p-10">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
          Terms of Service
        </h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          Last updated: December 25, 2026
        </p>

        <div className="mt-8 space-y-8 text-base leading-relaxed">
          <section>
            <h2 className="text-lg font-bold text-[#111827]">1. Purpose</h2>
            <p className="mt-2 text-[#6B7280]">
              These Terms of Service govern your use of the browser-based image
              resizing, cropping, format conversion, and KB compression tools
              provided by FitMyPix (https://fitmypix.com).
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              2. Nature of the Service
            </h2>
            <p className="mt-2 text-[#6B7280]">
              FitMyPix is a free client-side web utility designed to help you
              format your own images to target pixel dimensions, KB file sizes,
              JPG format, and 300 DPI metadata. All processing takes place
              locally inside your web browser without uploading files to our
              servers.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              3. Official Portal Acceptance &amp; Limitation of Liability
            </h2>
            <p className="mt-2 text-[#6B7280]">
              Government agencies, embassies, examination boards, and online
              portals may update their photo guidelines without notice. Visual
              criteria—such as background whiteness, shadows, eyeglasses glare,
              facial expression, and attire—must always be verified by the user
              prior to submission. FitMyPix is provided &quot;as is&quot; and is
              not liable for direct or indirect damages arising from application
              rejection or portal policy changes.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              4. User Responsibility &amp; Contact
            </h2>
            <p className="mt-2 text-[#6B7280]">
              You agree to process only images that you have the lawful right to
              use. All site source code, design assets, and written guides
              belong to FitMyPix. For questions regarding these terms, contact{" "}
              <a
                href="mailto:contact@fitmypix.com"
                className="font-semibold text-[#3B6EF6] underline underline-offset-2 hover:text-[#2554D6]"
              >
                contact@fitmypix.com
              </a>
              .
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
