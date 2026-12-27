import type { Metadata } from "next";
import { PrivacyPageShell } from "@/components/privacy/PrivacyPageShell";

const SITE_URL = "https://fitmypix.com";

export const metadata: Metadata = {
  title: "Free Private Online Face Blur — 100% Local, No Upload",
  description:
    "Automatically detect and blur or pixelate faces in photos 100% locally inside your web browser. Click any face to toggle ON/OFF, drag to mask license plates, and strip EXIF/GPS metadata with zero server uploads.",
  alternates: {
    canonical: `${SITE_URL}/en/face-blur`,
    languages: {
      en: `${SITE_URL}/en/face-blur`,
      ko: `${SITE_URL}/face-blur`,
      "x-default": `${SITE_URL}/en/face-blur`,
    },
  },
  openGraph: {
    title: "Free Private Online Face Blur — 100% Local, No Upload | FitMyPix",
    description:
      "Local AI face detection with click-to-toggle unmasking, manual redaction boxes, and automatic EXIF/GPS stripping—zero server uploads.",
    url: `${SITE_URL}/en/face-blur`,
    siteName: "FitMyPix",
    type: "website",
    locale: "en_US",
  },
};

export default function EnFaceBlurPage() {
  return (
    <PrivacyPageShell
      locale="en"
      variant="face-blur"
      badgeLabel="Local AI Face Detection · 0 Bytes Uploaded"
      h1="Private Online Face Blur & Pixelate"
      subtitle="Automatically detect and blur every face inside your browser—click any face to unblur yourself while keeping bystanders private, plus automatic EXIF & GPS removal."
      guideHeading="How Private Local Face Blurring Works"
      tips={[
        "Instant AI multi-face detection with selective click-to-toggle: Drop any group, street, or travel photo and FitMyPix runs Google MediaPipe FaceDetector (Apache 2.0) directly in your browser to blur every detected face. Simply click or tap any face box to reveal your own face while keeping bystanders anonymized.",
        "Zero cloud uploads for sensitive personal photos: Most online face-blur tools upload your family or street photos to remote servers for GPU inference. FitMyPix downloads the lightweight open-source model directly into your browser cache so your image bytes never leave your device.",
        "Three redaction styles plus manual drag boxes: Switch seamlessly between Pixelate (mosaic), smooth Blur, and opaque Solid Black boxes with an adjustable intensity slider. Need to hide a license plate, street sign, or name badge? Just drag anywhere on the canvas to add unlimited manual masks.",
        "Full original resolution with automatic EXIF & GPS stripping: Exporting re-encodes your image cleanly via HTML5 Canvas at full native pixels, completely stripping hidden GPS coordinates, device model, and timestamps before you share on social media or marketplaces.",
      ]}
      faq={[
        {
          q: "Can I unblur my own face while keeping background people blurred?",
          a: "Yes. After local AI detects and masks every face, simply click (or tap on mobile) any detected face box to toggle its blur OFF or back ON.",
        },
        {
          q: "Are my photos uploaded to a server for AI face detection?",
          a: "Never. The Apache 2.0 MediaPipe FaceDetector runs 100% locally inside your web browser using WebGL/WASM—zero bytes of your photo are ever transmitted to a server.",
        },
        {
          q: "Does it support iPhone HEIC photos and keep original resolution?",
          a: "Yes. iPhone .HEIC/.HEIF images are decoded locally in your browser, and downloaded JPG or PNG files preserve your photo's full original resolution.",
        },
        {
          q: "Does downloading remove GPS location and EXIF metadata?",
          a: "Yes. Every exported image is freshly rendered through HTML5 Canvas, automatically stripping all GPS coordinates, camera details, and EXIF metadata.",
        },
      ]}
      relatedLinks={[
        {
          href: "/en/id-masking",
          title: "ID & Document Redaction",
          desc: "Solid black box masking for ID numbers, contracts & plates",
        },
        {
          href: "/en/heic-to-jpg",
          title: "iPhone HEIC to JPG",
          desc: "Convert Apple HEIC photos locally with zero uploads",
        },
        {
          href: "/en/compress-100kb",
          title: "Compress Image to 100KB",
          desc: "9-step binary search KB compression in your browser",
        },
      ]}
    />
  );
}
