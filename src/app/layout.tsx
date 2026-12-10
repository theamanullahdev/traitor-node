import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Traitor Node",
  description: "Routers form alliances to carry the realm's envoys. One of them has turned. Find it.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
