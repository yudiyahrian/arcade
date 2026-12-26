import type { Metadata, Viewport } from "next";
import { Inter, Press_Start_2P } from "next/font/google";
import YaIcon from "@/components/ui/YaIcon";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const pixel = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-press-start",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Arcade", template: "%s | Arcade" },
};

export const viewport: Viewport = { themeColor: "#0f172a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-scroll-behavior: Next.js needs it with smooth scrolling, or a new page can open halfway down
    <html lang="en" data-scroll-behavior="smooth" className={`dark ${inter.variable} ${pixel.variable}`}>
      <body className="font-body bg-dark-900 text-white antialiased">
        {/* 64 pixels high. The rooms leave that much space at the top. */}
        <header className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between gap-4 bg-dark-900 border-b-3 border-dark-700 px-4">
          <a href="https://www.yudiya.my.id" className="group flex items-center gap-2 font-pixel text-xs">
            <span className="flex h-8 w-8 items-center justify-center bg-pixel-blue border-2 border-blue-400">
              <YaIcon size={22} />
            </span>
            <span>
              YUDIYA<span className="text-blue-400">.MY.ID</span>
            </span>
          </a>
          <a href="https://github.com/yudiyahrian/arcade" className="py-2 text-sm text-slate-300 underline hover:text-white">
            Source code
          </a>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
