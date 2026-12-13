"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import messages from "@/data/messages.ko.json";

export function Footer() {
  const pathname = usePathname() || "/";
  const isEn = pathname === "/en" || pathname.startsWith("/en/");
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-slate-200/70 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <p className="text-sm leading-relaxed text-[#6B7280]">
          {isEn
            ? "All photo resizing, cropping, and compression on FitMyPix run 100% locally inside your browser. Zero images are ever uploaded to or stored on any server."
            : messages.footer.privacyNotice}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6 text-sm text-[#6B7280]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              href={isEn ? "/en" : "/"}
              className="font-medium transition-colors hover:text-[#111827]"
            >
              {isEn ? "Home" : messages.footer.homeLink}
            </Link>
            <Link
              href={isEn ? "/" : "/en"}
              className="font-medium transition-colors hover:text-[#111827]"
            >
              {isEn ? "한국어 (KR)" : "English (EN)"}
            </Link>
            <Link
              href="/privacy"
              className="font-medium transition-colors hover:text-[#111827]"
            >
              {isEn ? "Privacy Policy" : messages.footer.privacyLink}
            </Link>
            <Link
              href="/terms"
              className="font-medium transition-colors hover:text-[#111827]"
            >
              {isEn ? "Terms of Service" : messages.footer.termsLink}
            </Link>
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
