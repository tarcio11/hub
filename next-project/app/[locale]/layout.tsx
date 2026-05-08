import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { Toaster } from "@/components/ui/sonner";
import { routing } from "@/i18n/routing";
import { AppShell } from "@/components/app-shell";
import "../globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "Hub — Hub de Documentação",
  description:
    "Hub centralizado de integração para Google Drive, GitHub, Kanbanize e arquivos locais.",
  generator: "v0.app",
};

export const viewport = {
  themeColor: "#0a0a0c",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} bg-background`}
    >
        <body className="font-sans antialiased text-foreground bg-background">
          {process.env.NODE_ENV !== "production" ? (
            <Script
              src="https://mcp.figma.com/mcp/html-to-design/capture.js"
              strategy="afterInteractive"
            />
          ) : null}
          <NextIntlClientProvider messages={messages}>
            <AppShell>{children}</AppShell>
            <Toaster position="top-right" richColors />
            {process.env.NODE_ENV === "production" && <Analytics />}
          </NextIntlClientProvider>
        </body>
      </html>
  );
}
