"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import messages from "@/data/messages.ko.json";

/** 실제 유료 결제 도입 시 true로 전환해 푸터에 환불정책 링크 노출 */
const SHOW_REFUND_LINKS = false;

export function Footer() {
  const pathname = usePathname() || "/";
  const locale =
    pathname === "/zh" || pathname.startsWith("/zh/")
      ? "zh"
      : pathname === "/en" || pathname.startsWith("/en/")
        ? "en"
        : "ko";
  const year = new Date().getFullYear();

  const notice =
    locale === "zh"
      ? "FitMyPix 的所有证件照裁剪、压缩与格式转换均在您的浏览器本地完成，绝不会向任何外部服务器上传或保存图片。"
      : locale === "en"
        ? "All photo resizing, cropping, and compression on FitMyPix run 100% locally inside your browser. Zero images are ever uploaded to or stored on any server."
        : messages.footer.privacyNotice;

  const homeHref = locale === "zh" ? "/zh" : locale === "en" ? "/en" : "/";
  const homeLabel =
    locale === "zh" ? "首页" : locale === "en" ? "Home" : messages.footer.homeLink;
  const aboutHref = locale === "ko" ? "/about" : "/en/about";
  const aboutLabel =
    locale === "zh" ? "关于我们" : locale === "en" ? "About" : "소개";
  const privacyHref = locale === "ko" ? "/privacy" : "/en/privacy";
  const privacyLabel =
    locale === "zh"
      ? "隐私政策"
      : locale === "en"
        ? "Privacy Policy"
        : messages.footer.privacyLink;
  const termsHref = locale === "ko" ? "/terms" : "/en/terms";
  const termsLabel =
    locale === "zh"
      ? "服务条款"
      : locale === "en"
        ? "Terms of Service"
        : messages.footer.termsLink;
  const refundHref = locale === "ko" ? "/refund" : "/en/refund";
  const refundLabel =
    locale === "zh"
      ? "退款政策"
      : locale === "en"
        ? "Refund Policy"
        : "환불정책";

  return (
    <footer className="mt-16 border-t border-slate-200/70 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <p className="text-sm leading-relaxed text-[#6B7280]">{notice}</p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6 text-sm text-[#6B7280]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              href={homeHref}
              className="font-medium transition-colors hover:text-[#111827]"
            >
              {homeLabel}
            </Link>
            {locale !== "ko" && (
              <Link
                href="/"
                className="font-medium transition-colors hover:text-[#111827]"
              >
                한국어
              </Link>
            )}
            {locale !== "en" && (
              <Link
                href="/en"
                className="font-medium transition-colors hover:text-[#111827]"
              >
                English
              </Link>
            )}
            {locale !== "zh" && (
              <Link
                href="/zh"
                className="font-medium transition-colors hover:text-[#111827]"
              >
                简体中文
              </Link>
            )}
            <Link
              href={aboutHref}
              className="font-medium transition-colors hover:text-[#111827]"
            >
              {aboutLabel}
            </Link>
            <Link
              href={privacyHref}
              className="font-medium transition-colors hover:text-[#111827]"
            >
              {privacyLabel}
            </Link>
            <Link
              href={termsHref}
              className="font-medium transition-colors hover:text-[#111827]"
            >
              {termsLabel}
            </Link>
            {SHOW_REFUND_LINKS && (
              <Link
                href={refundHref}
                className="font-medium transition-colors hover:text-[#111827]"
              >
                {refundLabel}
              </Link>
            )}
            <a
              href="mailto:contact@fitmypix.com"
              className="font-medium text-[#3B6EF6] transition-colors hover:text-[#2554D6]"
            >
              contact@fitmypix.com
            </a>
          </div>
          <p className="text-xs text-[#6B7280]">
            © {year} {messages.brand.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
