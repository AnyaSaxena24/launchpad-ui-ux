import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Launchpad | Job Search Tracker for Modern Professionals",
  description: "Stop losing track. Start moving forward. Launchpad replaces chaotic spreadsheets and scattered tabs with a calm, beautiful workspace for tracking every job application, contact, and interview.",
  keywords: ["job search", "job tracker", "application tracking system", "job hunt spreadsheet", "STAR story builder", "career CRM"],
  authors: [{ name: "Launchpad Team" }],
  openGraph: {
    title: "Launchpad | Job Search Tracker for Modern Professionals",
    description: "Launchpad replaces chaotic spreadsheets with a single, calm, organized workspace. Track applications, contacts, and prepare for interviews.",
    type: "website",
  },
};

import CommandPalette from "@/components/CommandPalette";
import { ReducedMotionProvider } from "@/store/ReducedMotionProvider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans text-zinc-900 selection:bg-indigo-100 selection:text-indigo-900">
        <ReducedMotionProvider>
          {children}
          <CommandPalette />
        </ReducedMotionProvider>
      </body>
    </html>
  );
}

