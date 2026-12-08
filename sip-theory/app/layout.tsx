import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SIP THEORY",
  description: "Every sip, a different world. Swipe through six flavour universes and build your drink.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#294D32" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="claude:search" content="An interactive website for SIP THEORY, a fictional premium drinks brand. Visitors swipe or drag between six colourful flavour worlds, each with a floating takeaway cup and drifting ingredients, then customize a drink and add it to a demo shopping bag. Like a cinematic beverage landing page or product carousel." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Anton&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
