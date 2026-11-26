import "@fontsource-variable/inter";
import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { LANG_HEADER_NAME, resolveLang } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = {
  title: "Guest Guide Lab",
  description: "Guida digitale dimostrativa per ospiti con dati di esempio.",
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headerList = await headers();
  const lang = resolveLang(headerList.get(LANG_HEADER_NAME));

  return (
    <html lang={lang}>
      <body className="antialiased bg-white text-[#111111] selection:bg-[#111111] selection:text-white">
        {children}
      </body>
    </html>
  );
}
