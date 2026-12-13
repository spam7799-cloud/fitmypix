import Link from "next/link";
import { Frame, Lock } from "lucide-react";
import messages from "@/data/messages.ko.json";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-7">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-[#111827] transition-opacity hover:opacity-85"
            aria-label="FitMyPix 홈으로 이동"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3B6EF6] text-white shadow-xs">
              <Frame className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-[#111827]">
              {messages.brand.name}
            </span>
          </Link>

          <nav
            aria-label="주요 메뉴"
            className="hidden items-center gap-1 md:flex"
          >
            <Link
              href="/#directory"
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-[#6B7280] transition-colors hover:bg-[#F4F6FA] hover:text-[#111827]"
            >
              전체 규격
            </Link>
            <Link
              href="/custom-resize"
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-[#6B7280] transition-colors hover:bg-[#F4F6FA] hover:text-[#111827]"
            >
              자유 압축
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
            title="모든 이미지 변환은 브라우저 내에서만 처리되며 서버로 전송되지 않습니다."
          >
            <Lock
              className="h-3.5 w-3.5 shrink-0 text-emerald-600"
              strokeWidth={2.3}
            />
            <span className="hidden sm:inline">100% 로컬 처리</span>
            <span className="sm:hidden">로컬 처리</span>
          </div>

          <Link
            href="/gov24-passport"
            className="inline-flex h-9 items-center justify-center rounded-full bg-[#3B6EF6] px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#2554D6] sm:h-10 sm:px-5 sm:text-sm"
          >
            바로 시작
          </Link>
        </div>
      </div>
    </header>
  );
}
