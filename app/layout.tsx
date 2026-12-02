import type { Metadata, Viewport } from "next";
import { Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const serif = Instrument_Serif({ variable: "--font-instrument-serif", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });
const mono = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Zource – Was kostet dein Carb?",
  description: "Preisvergleich für Sporternährung: Preis pro 25 g Kohlenhydrate, Nährwerte und Herkunft.",
};
export const viewport: Viewport = { themeColor: "#ece8df" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${serif.variable} ${mono.variable}`}>
      <body className="min-h-screen">
        <a href="#inhalt" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 btn-primary inline-flex items-center">Zum Inhalt springen</a>
        {children}
      </body>
    </html>
  );
}
