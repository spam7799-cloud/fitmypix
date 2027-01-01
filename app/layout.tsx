import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LanguageBanner } from "@/components/layout/LanguageBanner";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://fitmypix.com"),
  title: {
    default: "FitMyPix — 제출처별 사진 크기·용량 원클릭 맞춤",
    template: "%s | FitMyPix",
  },
  description:
    "여권, 주민등록증, 국가시험, 해외 비자, K-ETA, 실손보험 영수증까지. 서버 전송 없이 브라우저에서 100% 안전하게 사진 픽셀과 용량(KB)을 맞추세요.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: {
      "naver-site-verification":
        process.env.NAVER_SITE_VERIFICATION ||
        "9e66f68a42b7eb021cb6e0275c2e2e9511e6a474",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="flex min-h-screen flex-col bg-[#F4F6FA] text-[#111827] antialiased">
        <LanguageBanner />
        <Header />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
