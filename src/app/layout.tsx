import type { Metadata } from "next";
import { Martian_Mono, Noto_Sans } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/ui/AppShell";

const display = Martian_Mono({ subsets: ["latin"], weight: ["600"], variable: "--font-display-next" });
const body = Noto_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-body-next" });

export const metadata: Metadata = { title: "Atínale", description: "El regalo que ella sí quiere." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={`${display.variable} ${body.variable}`}>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
