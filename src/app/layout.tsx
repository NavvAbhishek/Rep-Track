import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import BottomNav from "@/components/BottomNav";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gym Progress",
  description: "Track gym days and exercise progress",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${dmSans.variable} h-full antialiased`}>
      <body className="min-h-full">
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-canvas md:border-x md:border-gray-300">
          <main className="flex-1 px-4 pb-28 pt-6">{children}</main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
