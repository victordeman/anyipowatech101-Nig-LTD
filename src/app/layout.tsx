import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { COMPANY } from "@/lib/company";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: `${COMPANY.name} | Solar PV, Inverter Storage & Electrical Engineering`,
    template: `%s | ${COMPANY.name}`,
  },
  description:
    "Residential and commercial solar PV installations, parallel LiFePO4 inverter power rooms, new-build electrical conduit engineering, transformer servicing, and architectural POP/LED lighting across Nigeria.",
  openGraph: {
    type: "website",
    locale: "en_NG",
    siteName: COMPANY.name,
    images: [
      {
        url: "/images/inverters/commercial-6x-parallel-power-room.webp",
        width: 1200,
        height: 900,
        alt: "Anyipowatech101 Nig LTD commercial parallel hybrid inverter power room",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body className="min-h-screen antialiased">
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
