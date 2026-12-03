import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { themeScript } from "@kit/components/foundations/theme-script";

export const metadata: Metadata = {
  title: "UI kit lab",
  description: "Every kit component in every variant, size, state, theme and density.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript("system") }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
