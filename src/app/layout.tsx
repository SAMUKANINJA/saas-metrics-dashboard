import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Orbitly · SaaS revenue metrics dashboard",
  description: "MRR, churn, net revenue retention and cohort analysis for a fictional SaaS company. Built with Next.js, TypeScript, Tailwind CSS and Recharts.",
};

// Applies the saved theme before the first paint to avoid a flash.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
