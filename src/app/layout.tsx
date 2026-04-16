import type { Metadata } from "next";
import { Instrument_Serif, Inter } from "next/font/google";

import { CodeVXLoaderHost } from "@/components/codevx/codevx-loader-host";
import "./globals.css";

const bodyFont = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const displayFont = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-display",
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Velorah",
  description: "Where dreams rise through the silence.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${displayFont.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col font-sans">
        {children}
        <CodeVXLoaderHost />
      </body>
    </html>
  );
}
