import Link from "next/link";
import { Frame, Lock } from "lucide-react";
import messages from "@/data/messages.ko.json";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-slate-900 transition-opacity hover:opacity-80"
          aria-label="FitMyPix 홈으로 이동"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
            <Frame className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-slate-900">
            {messages.brand.name}
          </span>
        </Link>

        <div
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:px-3.5 sm:text-sm"
          title="모든 이미지 변환은 브라우저 내에서만 처리되며 서버로 전송되지 않습니다."
        >
          <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-600" strokeWidth={2.4} />
          <span className="hidden sm:inline">서버 전송 없음 (100% 로컬)</span>
          <span className="sm:hidden">100% 로컬 처리</span>
        </div>
      </div>
    </header>
  );
}
