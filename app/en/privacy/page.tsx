import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

const SITE_URL = "https://fitmypix.com";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "FitMyPix processes all photos 100% locally inside your web browser. Zero images are ever uploaded to or stored on any external server.",
  alternates: {
    canonical: `${SITE_URL}/en/privacy`,
    languages: {
      en: `${SITE_URL}/en/privacy`,
      ko: `${SITE_URL}/privacy`,
      "x-default": `${SITE_URL}/en/privacy`,
    },
  },
  openGraph: {
    title: "Privacy Policy | FitMyPix",
    description:
      "FitMyPix processes all photos 100% locally inside your web browser with zero server uploads.",
    url: `${SITE_URL}/en/privacy`,
    siteName: "FitMyPix",
    type: "website",
    locale: "en_US",
  },
};

export default function EnPrivacyPage() {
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
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          100% Local Browser Processing
        </div>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          Last updated: December 30, 2026
        </p>

        <div className="mt-8 space-y-8 text-base leading-relaxed">
          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              1. Zero Image Uploads &amp; Local Processing Principle
            </h2>
            <p className="mt-2 text-[#6B7280]">
              FitMyPix (https://fitmypix.com) is a static web utility that does
              not require accounts, sign-in, or a file-upload backend. Every
              passport photo, visa portrait, handwritten signature, ID scan, or
              receipt you select is cropped, resized, and compressed exclusively
              inside your web browser&apos;s local memory. Zero bytes of your
              image files are ever transmitted to or stored on an external
              server.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              2. Temporary Browser Memory, EXIF Stripping &amp; Model Cache
            </h2>
            <p className="mt-2 text-[#6B7280]">
              Temporary preview URLs (Object URLs) created locally during image
              conversion are automatically revoked from your device memory as
              soon as you choose another photo, reset the tool, or close the
              browser tab. Exported images are re-encoded via HTML5 Canvas,
              automatically stripping hidden GPS coordinates and EXIF camera
              metadata. Public open-source AI model weights may be cached in
              your browser Cache API for faster repeat visits, while your photos
              are never stored or uploaded.
            </p>
          </section>

          {/* [검토 필요] Review LemonSqueezy payment processor data handling disclosure before launching paid tiers */}
          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              3. Payment Processing &amp; Open-Source Model Licenses
            </h2>
            <p className="mt-2 text-[#6B7280]">
              If you purchase a paid digital plan or license, payment
              processing, tax compliance, and receipts are handled directly by
              LemonSqueezy as Merchant of Record. FitMyPix does not collect or
              store your credit card details. See our{" "}
              <Link
                href="/en/refund"
                className="font-semibold text-[#3B6EF6] underline underline-offset-2 hover:text-[#2554D6]"
              >
                Refund Policy
              </Link>{" "}
              for billing and refund details. Local AI tools use Google
              MediaPipe FaceDetector (Apache 2.0), Tesseract.js (Apache 2.0),
              MODNet (Apache 2.0), and ONNX Runtime Web (MIT).
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              4. Advertising &amp; Analytics Cookies
            </h2>
            <p className="mt-2 text-[#6B7280]">
              To keep FitMyPix free without paywalls or watermarks, third-party
              advertising networks such as Google AdSense and privacy-friendly
              web traffic analytics (Cloudflare Web Analytics) may be used.
              Third-party ad vendors, including Google, may use cookies to serve
              ads based on prior visits to this or other websites. You can opt
              out of personalized advertising at any time through Google Ad
              Settings or your browser&apos;s cookie controls.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              5. Policy Updates &amp; Contact
            </h2>
            <p className="mt-2 text-[#6B7280]">
              We may update this Privacy Policy to reflect legal or operational
              changes, and any updates will be posted on this page. For privacy
              or service inquiries, please contact us at:
            </p>
            <p className="mt-3 text-sm font-semibold text-[#111827]">
              Official Email:{" "}
              <a
                href="mailto:contact@fitmypix.com"
                className="text-[#3B6EF6] underline underline-offset-2 hover:text-[#2554D6]"
              >
                contact@fitmypix.com
              </a>
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
