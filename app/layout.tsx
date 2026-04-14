import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navigation from "./components/Navigation";
import ClientProviders from "./components/ClientProviders";
import ContactButton from "./components/ContactButton";
import BottomNav from "./components/BottomNav";
import ThemeBackground from "./components/ThemeBackground";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.autogamestore.com"),
  title: {
    default: "AutoGameStore | เติมเกมออนไลน์ราคาถูก ระบบออโต้ 24 ชม. Netflix Spotify",
    template: "%s | AutoGameStore",
  },
  description: "เติมเกมออนไลน์ราคาถูก ระบบออโต้ 24 ชม. ROV Free Fire PUBG ซื้อ Netflix Spotify Premium ไม่ต้องมีบัตรเครดิต จ่ายผ่านพร้อมเพย์ ทรูมันนี่",
  keywords: ["เติมเกมออนไลน์", "เติมเกมราคาถูก", "เติม ROV", "เติม Free Fire", "Diamond FF", "Netflix ราคาถูก", "Spotify Premium", "เติมเกมพร้อมเพย์", "เติมเกมทรูมันนี่", "autogamestore", "ร้านเติมเกม", "เว็บเติมเกมน่าเชื่อถือ"],
  authors: [{ name: "AutoGameStore" }],
  creator: "AutoGameStore",
  publisher: "AutoGameStore",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/favicon.ico",
  },
  
  // Open Graph (Facebook, LinkedIn, etc.)
  openGraph: {
    title: "AutoGameStore | เติมเกมออนไลน์ราคาถูก 24 ชม.",
    description: "เติมเกมออนไลน์ราคาถูก ROV Free Fire PUBG Netflix Spotify ระบบออโต้ 24 ชม. ไม่ต้องมีบัตรเครดิต",
    url: "https://www.autogamestore.com",
    siteName: "AutoGameStore",
    images: [
      {
        url: "https://www.autogamestore.com/banner.jpg",
        width: 1200,
        height: 630,
        alt: "AutoGameStore - เติมเกมออนไลน์ราคาถูก",
      },
    ],
    locale: "th_TH",
    type: "website",
  },

  // Twitter Card
  twitter: {
    card: "summary_large_image",
    title: "AutoGameStore | เติมเกมออนไลน์ราคาถูก 24 ชม.",
    description: "เติมเกมออนไลน์ราคาถูก ROV Free Fire PUBG Netflix Spotify ระบบออโต้ 24 ชม.",
    images: ["https://www.autogamestore.com/banner.jpg"],
    creator: "@autogamestore",
  },

  // Robots
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased dark:bg-slate-950 dark:text-gray-100`}
      >
        <ClientProviders>
          <ThemeBackground />
          <div className="relative min-h-screen">
            <div className="relative pb-20 md:pb-0">
              <Navigation session={session} />
              {children}
            </div>
            <ContactButton />
            <BottomNav />
          </div>
        </ClientProviders>
      </body>
    </html>
  );
}
