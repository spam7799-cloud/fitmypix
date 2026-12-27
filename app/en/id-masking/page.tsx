import type { Metadata } from "next";
import { PrivacyPageShell } from "@/components/privacy/PrivacyPageShell";

const SITE_URL = "https://fitmypix.com";

export const metadata: Metadata = {
  title: "Private ID & Document Redaction Tool — Local Browser Masking",
  description:
    "Redact ID numbers, bank details, contracts, and license plates with irreversible solid black boxes 100% locally in your browser. Zero server uploads and automatic EXIF/GPS metadata removal.",
  alternates: {
    canonical: `${SITE_URL}/en/id-masking`,
    languages: {
      en: `${SITE_URL}/en/id-masking`,
      ko: `${SITE_URL}/id-masking`,
      "x-default": `${SITE_URL}/en/id-masking`,
    },
  },
  openGraph: {
    title: "Private ID & Document Redaction Tool — Local Browser Masking | FitMyPix",
    description:
      "Draw irreversible solid black redaction boxes over ID cards, contracts, and license plates 100% locally with automatic EXIF/GPS stripping.",
    url: `${SITE_URL}/en/id-masking`,
    siteName: "FitMyPix",
    type: "website",
    locale: "en_US",
  },
};

export default function EnIdMaskingPage() {
  return (
    <PrivacyPageShell
      locale="en"
      variant="id-masking"
      badgeLabel="ID & Document Redaction · 0 Bytes Uploaded"
      h1="Private ID, Document & Plate Redaction"
      subtitle="Drag to permanently cover ID numbers, account digits, addresses, or license plates with solid opaque black boxes—100% locally in your browser with automatic EXIF & GPS stripping."
      guideHeading="Best Practices for Safe Document & ID Redaction"
      tips={[
        "Why opaque solid black boxes beat light blur on IDs and contracts: Semi-transparent phone markup tools or light Gaussian blurs can sometimes leave digits partially readable. FitMyPix's ID Redaction mode defaults to 100% opaque solid black rectangles that permanently overwrite pixels upon Canvas export.",
        "Zero server uploads for high-risk documents: Passports, driver's licenses, bank statements, lease agreements, and tax forms should never be uploaded to third-party online editors. Everything on FitMyPix executes locally in your browser memory—you can even go offline after loading the page.",
        "Effortless drag-and-drop redaction on desktop and mobile: Drag with your mouse or finger to place unlimited redaction boxes over sensitive fields. Tap any manual box to remove it or click Undo to step back cleanly.",
        "Optional local AI face masking plus guaranteed EXIF/GPS removal: Need to hide the ID portrait too? Toggle 'Auto Face Detection (AI)' ON at any time. Every downloaded JPG or PNG is re-encoded at full resolution with GPS coordinates and device metadata completely stripped.",
      ]}
      faq={[
        {
          q: "Can redacted numbers under the solid black box be recovered?",
          a: "No. When exported, the black rectangle permanently overwrites the underlying pixels on a fresh HTML5 Canvas before encoding a brand-new JPG or PNG file.",
        },
        {
          q: "Are my ID card or contract photos ever sent to a remote server?",
          a: "Never. FitMyPix has no file-upload backend. All redaction and export steps run 100% locally inside your browser tab.",
        },
        {
          q: "Does touch-dragging work cleanly on mobile phones?",
          a: "Yes. The redaction canvas locks page scrolling during touch gestures so you can accurately drag boxes over ID numbers or license plates on any smartphone.",
        },
        {
          q: "Can I also blur faces on the same document or photo?",
          a: "Yes. Simply check 'Auto Face Detection (AI)' in the options panel to automatically detect and mask faces alongside your manual redaction boxes.",
        },
      ]}
      relatedLinks={[
        {
          href: "/en/face-blur",
          title: "Private Online Face Blur",
          desc: "Auto AI face detection with click-to-unblur toggle",
        },
        {
          href: "/en/signature-resizer",
          title: "Signature Resizer",
          desc: "140×60 / 200×80px & 10–20KB exam signature tool",
        },
        {
          href: "/en/compress-100kb",
          title: "Compress Image to 100KB",
          desc: "Shrink ID scans and forms strictly under 100KB locally",
        },
      ]}
    />
  );
}
