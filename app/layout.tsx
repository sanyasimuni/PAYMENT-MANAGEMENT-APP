import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UNITRAPAY | Secure Transaction Management",
  description: "Advanced transaction monitoring and settlement platform for businesses.",
  metadataBase: new URL("http://localhost:3000")
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

