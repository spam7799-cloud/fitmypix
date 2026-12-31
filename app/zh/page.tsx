import type { Metadata } from "next";
import { ZhHomeDirectory } from "@/components/home/ZhHomeDirectory";
import { getAllZhPresets } from "@/lib/presets.zh";

export const metadata: Metadata = {
  title: "护照·签证证件照裁剪与 KB 压缩工具 (100% 本地处理)",
  description:
    "免费在线制作中国护照、COVA 签证、标准一寸照、美国 DS-160、英国/申根、韩国签证与 K-ETA 证件照，支持 100KB 压图与苹果 HEIC 转 JPG。100% 浏览器本地处理，照片绝不上传服务器。",
  alternates: {
    canonical: "https://fitmypix.com/zh",
    languages: {
      ko: "https://fitmypix.com",
      en: "https://fitmypix.com/en",
      "zh-Hans": "https://fitmypix.com/zh",
      "x-default": "https://fitmypix.com/en",
    },
  },
  openGraph: {
    title: "FitMyPix — 100% 本地处理护照·签证证件照裁剪与压图",
    description:
      "照片文件绝不上传服务器（浏览器本地处理），精准匹配官方像素尺寸、300DPI 与 KB 文件大小限制。",
    url: "https://fitmypix.com/zh",
    siteName: "FitMyPix",
    type: "website",
    locale: "zh_CN",
  },
  twitter: {
    card: "summary",
    title: "FitMyPix — 免费本地证件照裁剪与 KB 压缩工具",
    description:
      "支持中国护照、一寸照、美签、英签、韩签、K-ETA 及 iPhone HEIC 转 JPG，全程本机处理。",
  },
};

export default function ZhHomePage() {
  const presets = getAllZhPresets();

  return <ZhHomeDirectory presets={presets} />;
}
