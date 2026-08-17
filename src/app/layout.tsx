import type { Metadata, Viewport } from "next";
import { Manrope, Fraunces } from "next/font/google";
import { StoreHydration } from "@/components/StoreHydration";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MAREA — del mar a tu mesa",
  description:
    "Marketplace de pescado y marisco con origen en lonja. Demo navegable con datos simulados.",
};

export const viewport: Viewport = {
  themeColor: "#0b4a63",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${manrope.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-hielo text-tinta">
        <StoreHydration />
        {children}
      </body>
    </html>
  );
}
