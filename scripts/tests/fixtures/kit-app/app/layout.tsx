import type { Metadata } from "next";
import "./globals.css";
import { themeScript } from "../components/kit/foundations/theme-script";

export const metadata: Metadata = { title: "Invoices | Kit app" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript("system") }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
