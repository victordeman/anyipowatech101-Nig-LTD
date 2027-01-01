import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Anyipowatech101 Nig LTD | Solar, Inverter Storage & Electrical Engineering",
  description:
    "Residential and commercial solar PV, parallel LiFePO4 inverter power rooms, electrical engineering, transformer servicing, and architectural LED lighting across Nigeria.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
