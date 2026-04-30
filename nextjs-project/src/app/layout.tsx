import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { Providers } from "@/components/Providers";
import { ToastContainer } from "@/components/ui/Toast";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | Team Hub",
    default: "Team Hub",
  },
  description: "Base de conhecimento interna para equipes.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${jetBrainsMono.variable}`}
    >
      <body className="flex h-screen overflow-hidden">
        <Providers>
          {/* Skip link — first DOM element for keyboard accessibility */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[999] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg"
            style={{ color: "var(--color-text-primary)" }}
          >
            Pular para o conteúdo
          </a>

          <Sidebar />

          <main
            id="main-content"
            className="flex-1 overflow-y-auto"
            style={{ backgroundColor: "var(--color-bg-canvas)" }}
          >
            {children}
          </main>

          <ToastContainer />
        </Providers>
      </body>
    </html>
  );
}
