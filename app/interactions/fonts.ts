import localFont from "next/font/local";

export const barlow = localFont({
  src: [
    { path: "../fonts/Barlow-Regular.woff2", weight: "400" },
    { path: "../fonts/Barlow-Medium.woff2", weight: "500" },
  ],
  variable: "--font-barlow",
  display: "swap",
});
export const barlowCondensed = localFont({ src: "../fonts/BarlowCondensed-Medium.woff2", weight: "500", variable: "--font-barlow-condensed", display: "swap" });
export const plexSans = localFont({ src: "../fonts/IBMPlexSans-Variable.woff2", weight: "100 700", variable: "--font-plex-sans", display: "swap" });
export const archivo = localFont({ src: "../fonts/Archivo-Variable.woff2", weight: "100 900", variable: "--font-archivo", display: "swap" });
export const doto = localFont({ src: "../fonts/Doto-Variable.woff2", weight: "100 900", variable: "--font-doto", display: "swap" });
export const atkinson = localFont({ src: "../fonts/AtkinsonNext-Variable.woff2", weight: "200 800", variable: "--font-atkinson", display: "swap" });
export const martian = localFont({ src: "../fonts/MartianMono-Variable.woff2", weight: "100 800", variable: "--font-martian", display: "swap" });

export const fontVariables = [barlow, barlowCondensed, plexSans, archivo, doto, atkinson, martian].map((f) => f.variable).join(" ");
