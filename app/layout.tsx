import type { Metadata } from "next";
import Link from "next/link";
import localFont from "next/font/local";
import PaletteBar from "@/components/PaletteBar";
import "./styles/lab.css";
import "./styles/app.css";
import "./styles/variants.css";
import "./styles/type.css";
import "./styles/tactile.css";
import "./styles/system.css";
import "./styles/tokens.css";
import "@/components/ui/ui.css";

const inter = localFont({
  src: "./fonts/InterVariable.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

const instrumentSerif = localFont({
  src: [
    {
      path: "./fonts/InstrumentSerif-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/InstrumentSerif-Italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-instrument",
  display: "swap",
});

const plexMono = localFont({
  src: [
    {
      path: "./fonts/IBMPlexMono-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/IBMPlexMono-Medium.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-plex",
  display: "swap",
});

const newsreader = localFont({
  src: "./fonts/Newsreader-Italic.woff2",
  variable: "--font-newsreader",
  weight: "200 800",
  style: "italic",
  display: "swap",
});

const newsreaderRoman = localFont({
  src: "./fonts/Newsreader-Roman.woff2",
  variable: "--font-newsreader-roman",
  weight: "200 800",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Style Lab",
  description: "A personal design-system lab.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={[
        inter.variable,
        instrumentSerif.variable,
        plexMono.variable,
        newsreader.variable,
        newsreaderRoman.variable,
      ].join(" ")}
    >
      <body>
        <header className="topbar">
          <Link href="/" className="topbar-mark">
            Style Lab <span>/</span> Vol. 01
          </Link>
          <nav className="topbar-nav" aria-label="Lab sections">
            <Link href="/">Index</Link>
            <Link href="/type">Type</Link>
            <Link href="/system">System</Link>
            <Link href="/interactions">Interactions</Link>
            <Link href="/kitchen-sink">Kit</Link>
            <Link href="/influences">Influences</Link>
          </nav>
        </header>
        <PaletteBar />
        {children}
      </body>
    </html>
  );
}
