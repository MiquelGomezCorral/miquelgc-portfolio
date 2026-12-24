import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/styles/globals.css";

// Keep out of search. Do not list these pages in the sitemap, robots.txt or llms.txt.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function BankingLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-miquel-background px-6 py-12 font-sans text-miquel-white-200 sm:px-10 sm:py-20">
        {children}
      </body>
    </html>
  );
}
