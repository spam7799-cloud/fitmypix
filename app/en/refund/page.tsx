import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ReceiptText, ShieldCheck } from "lucide-react";

const SITE_URL = "https://fitmypix.com";

export const metadata: Metadata = {
  title: "Refund Policy",
  description:
    "Refund Policy for FitMyPix digital products and paid plans processed via LemonSqueezy, plus our 100% local processing principle and contact@fitmypix.com support.",
  alternates: {
    canonical: `${SITE_URL}/en/refund`,
    languages: {
      en: `${SITE_URL}/en/refund`,
      ko: `${SITE_URL}/refund`,
      "x-default": `${SITE_URL}/en/refund`,
    },
  },
  openGraph: {
    title: "Refund Policy | FitMyPix",
    description:
      "Transparent 14-day unused digital refund policy draft, LemonSqueezy Merchant of Record details, and official support email.",
    url: `${SITE_URL}/en/refund`,
    siteName: "FitMyPix",
    type: "website",
    locale: "en_US",
  },
};

export default function EnRefundPage() {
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
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700 ring-1 ring-blue-100">
            <ReceiptText className="h-4 w-4 text-[#3B6EF6]" />
            Billing &amp; Refund Policy
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            0% Server Uploads · 100% Local
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
          Refund Policy
        </h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          Last updated: December 30, 2026
        </p>

        <div className="mt-8 space-y-8 text-base leading-relaxed">
          {/* [검토 필요] Confirm free vs. paid product tiers and digital license names once LemonSqueezy products are created */}
          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              1. Free Core Tools &amp; Paid Digital Offerings
            </h2>
            <p className="mt-2 text-[#6B7280]">
              Core tools on FitMyPix (https://fitmypix.com)—including photo
              resizing, KB compression, local AI background removal, passport
              formatting, and privacy blurring—run 100% locally in your browser
              with zero server uploads and are available free of charge. This
              Refund Policy applies to any paid digital plans, licenses, or
              add-on features offered by FitMyPix.
            </p>
          </section>

          {/* [검토 필요] Review 14-day window, definition of "unused" digital item, and EU/UK/KR statutory withdrawal rules */}
          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              2. Refund Eligibility (14-Day Unused Policy)
            </h2>
            <ul className="mt-2.5 list-disc space-y-2 pl-5 text-[#6B7280]">
              <li>
                <strong className="text-[#111827]">
                  Unused purchases within 14 days:
                </strong>{" "}
                If you have not activated or used your digital license or paid
                feature, you may request a full refund within 14 calendar days
                of purchase.
              </li>
              <li>
                <strong className="text-[#111827]">
                  Technical defects or duplicate charges:
                </strong>{" "}
                If a verified technical issue prevents normal use of a paid
                feature or you were accidentally charged twice for the same
                order, we will issue a prompt refund.
              </li>
              <li>
                <strong className="text-[#111827]">
                  Used digital goods:
                </strong>{" "}
                Because digital goods and instant-access licenses cannot be
                returned once consumed, refunds may be limited after active use,
                except where required by applicable consumer protection laws.
              </li>
            </ul>
          </section>

          {/* [검토 필요] Confirm LemonSqueezy Merchant of Record terms and subscription cancellation rules if recurring billing is added */}
          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              3. Merchant of Record (LemonSqueezy)
            </h2>
            <p className="mt-2 text-[#6B7280]">
              Our order process and payment checkout are conducted by our online
              reseller and Merchant of Record,{" "}
              <strong className="text-[#111827]">LemonSqueezy</strong>.
              LemonSqueezy handles payment processing, receipts, sales tax/VAT
              compliance, and refund disbursement. FitMyPix never stores your
              credit card numbers or sensitive billing credentials.
            </p>
          </section>

          {/* [검토 필요] Confirm support response SLA (2-3 business days) and legal entity/operator name if required by LemonSqueezy */}
          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              4. How to Request a Refund
            </h2>
            <p className="mt-2 text-[#6B7280]">
              To request a refund, email us with your purchase email address,
              LemonSqueezy Order ID, and a brief reason for your request. We
              review all inquiries within 2–3 business days. Approved refunds
              are returned to your original payment method and typically appear
              within 5–10 business days depending on your bank or card issuer.
            </p>
            <p className="mt-3 text-sm font-semibold text-[#111827]">
              Official Support Email:{" "}
              <a
                href="mailto:contact@fitmypix.com"
                className="text-[#3B6EF6] underline underline-offset-2 hover:text-[#2554D6]"
              >
                contact@fitmypix.com
              </a>
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#111827]">
              5. Open-Source Model Licenses &amp; Related Policies
            </h2>
            <p className="mt-2 text-[#6B7280]">
              FitMyPix&apos;s on-device AI features rely exclusively on
              commercially permissive open-source software: Google MediaPipe
              FaceDetector (Apache 2.0), Tesseract.js (Apache 2.0), MODNet
              (Apache 2.0), and ONNX Runtime Web (MIT). Please also review our{" "}
              <Link
                href="/en/terms"
                className="font-semibold text-[#3B6EF6] underline underline-offset-2 hover:text-[#2554D6]"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/en/privacy"
                className="font-semibold text-[#3B6EF6] underline underline-offset-2 hover:text-[#2554D6]"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
