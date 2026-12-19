import type { Metadata, Viewport } from "next";
import { Instrument_Sans, JetBrains_Mono, Source_Serif_4 } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import { PageTransition } from "@/components/PageTransition";
import { PortfolioChat } from "@/components/PortfolioChat";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const sourceSerif = Source_Serif_4({ subsets: ["latin"], variable: "--font-serif", display: "swap" });
const instrumentSans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  // Makes the preview image and icon links absolute, as social sites require.
  metadataBase: new URL("https://archit512.github.io"),
  title: { default: siteConfig.name, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
  },
  twitter: { card: "summary_large_image", title: siteConfig.name, description: siteConfig.description },
};

export const viewport: Viewport = { themeColor: "#FBFBF9" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={cn(sourceSerif.variable, instrumentSans.variable, jetbrainsMono.variable)}>
      <body className="min-h-screen bg-canvas font-sans text-fg antialiased">
        {children}
        {/* Lives in the layout so a loaded model survives page changes. */}
        <PortfolioChat />
        <PageTransition />
      </body>
    </html>
  );
}
