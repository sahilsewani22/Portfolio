import type { Metadata, Viewport } from "next";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/manrope/800.css";
import "./globals.css";
import { PageTransitionProvider } from "@/components/page-transition";
import { SiteChrome, SiteFooter } from "@/components/site-chrome";

const themeScript = `try{var t=localStorage.getItem("theme");document.documentElement.dataset.theme=t==="light"?"light":"dark"}catch(e){}`;

export const viewport: Viewport = { themeColor: "#0a0b0a", viewportFit: "cover" };

export const metadata: Metadata = {
  title: "Sahil Sewani — Frontend Developer & AI-Focused Product Builder",
  description:
    "Portfolio of Sahil Sewani — a B.Tech CSE (AI) student building frontend interfaces, AI-powered apps and product ideas.",
  openGraph: {
    title: "Sahil Sewani — Frontend Developer & AI-Focused Product Builder",
    description:
      "Frontend developer and B.Tech CSE (AI) student. Projects and hackathon work.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <PageTransitionProvider>
          <SiteChrome />
          {children}
          <SiteFooter />
        </PageTransitionProvider>
      </body>
    </html>
  );
}
