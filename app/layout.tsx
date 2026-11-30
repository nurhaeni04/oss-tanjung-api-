import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import BackNavigationGuard from "@/components/auth/BackNavigationGuard";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "OSS Tanjung Api",
  description: "Online Service System Tanjung Api",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <BackNavigationGuard />
        {children}
      </body>
    </html>
  );
}
