import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/contexts/Providers";

export const metadata: Metadata = {
  title: "Chess Clock",
  description: "Professional chess clock for competitive and casual play",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
