import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { getSettings } from "@/lib/settings";
import "./globals.css";

const font = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const base = process.env.SITE_URL || "http://localhost:3000";
  return {
    metadataBase: new URL(base),
    title: { default: `${s.siteName} – Thiết kế đồ họa & In ấn trọn gói`, template: `%s | ${s.siteName}` },
    description: s.seoDescription,
    keywords: ["thiết kế logo", "in ấn", "in name card", "in bạt", "thiết kế bao bì", "in decal", "3S COLOR"],
    openGraph: { type: "website", locale: "vi_VN", siteName: s.siteName, description: s.seoDescription },
  };
}

export const viewport: Viewport = { themeColor: "#0b1f4b" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body className={`${font.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
