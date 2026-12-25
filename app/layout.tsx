import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Anybody, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";
import Halo from "@/components/Halo";
import { QuestProvider } from "@/components/quest";
import QuestButton, { QuestList } from "@/components/QuestButton";
import Sea from "@/components/Sea";
import TopBar from "@/components/TopBar";
import { posts } from "@/content/posts";
import { site } from "@/content/site";
import { prints, stories } from "@/lib/posts";
import { activeBadges } from "@/lib/quest";

const anybody = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anybody" });
const instrumentSans = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument-sans" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono" });

// Runs before the first paint so a remembered dark theme never flashes light.
const themeScript = "try { if (localStorage.theme === 'dark') document.documentElement.dataset.theme = 'dark' } catch {}";

const { title, description } = site;
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL; // there is no domain yet

// The share pictures' tags come from app/opengraph-image.tsx; Twitter takes the same one.
export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3210"),
  title,
  description,
  openGraph: { type: "website", title, description },
  twitter: { card: "summary_large_image", title, description },
};

// Rebuilt once a day, so the year in the footer is never stale.
export const revalidate = 86400;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anybody.variable} ${instrumentSans.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Sea />
        <QuestProvider active={activeBadges({ stories: stories(posts).length > 0, prints: prints(posts).length > 0 })}>
          <TopBar quest={<QuestButton />} />
          <QuestList />
          {children}
          <Footer />
          <Halo />
        </QuestProvider>
        {/* only on Vercel: anywhere else its script answers 404 */}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
