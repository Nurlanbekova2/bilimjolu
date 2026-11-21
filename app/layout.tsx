import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bilimjolu — Цифровая платформа управления школой",
  description:
    "Bilimjolu объединяет учеников, родителей, учителей и администрацию в единой цифровой экосистеме. Автоматизация учебных, административных и финансовых процессов частной школы.",
  keywords: "school management, LMS, bilimjolu, цифровая школа, электронный журнал",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-slate-900">
        {children}
      </body>
    </html>
  );
}
