import type { Metadata } from "next";
export const dynamic = "force-dynamic";
import "./globals.css";

export const metadata: Metadata = {
  title: "UNITRAPAY | Secure Transaction Management",
  description: "Advanced transaction monitoring and settlement platform for businesses.",
  metadataBase: new URL("http://localhost:3000")
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

