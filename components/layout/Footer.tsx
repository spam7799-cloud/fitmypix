import Link from "next/link";
import messages from "@/data/messages.ko.json";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <p className="text-sm leading-relaxed text-slate-600">
          {messages.footer.privacyNotice}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6 text-sm text-slate-500">
          <div className="flex items-center gap-5">
            <Link href="/" className="font-medium transition-colors hover:text-slate-900">
              {messages.footer.homeLink}
            </Link>
            <Link
              href="/privacy"
              className="font-medium transition-colors hover:text-slate-900"
            >
              {messages.footer.privacyLink}
            </Link>
            <Link
              href="/terms"
              className="font-medium transition-colors hover:text-slate-900"
            >
              {messages.footer.termsLink}
            </Link>
          </div>
          <p className="text-xs text-slate-400">
            © {year} {messages.brand.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
