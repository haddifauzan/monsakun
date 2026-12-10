import type { Metadata } from "next";
import { Fredoka, Inter } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MONSAKUN - Game Edukasi Matematika Problem Posing",
  description:
    "Platform permainan edukasi matematika berbasis penyusunan kartu cerita untuk siswa SD.",
  icons: {
    icon: "/stickers/star.png",
    apple: "/stickers/star.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${fredoka.variable} ${inter.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col font-sans antialiased bg-background text-foreground"
      >
        {children}
      </body>
    </html>
  );
}
