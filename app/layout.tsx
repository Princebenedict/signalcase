import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SignalCase",
  description: "Your network failed. Your evidence shouldn’t.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@500,700,800&f[]=satoshi@500,700&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
