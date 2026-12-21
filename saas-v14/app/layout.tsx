import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CATE V14",
  description: "Control de cosecha de caña por frente y labor.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-CO">
      <body className="antialiased">{children}</body>
    </html>
  );
}
