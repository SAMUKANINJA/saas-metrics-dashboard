import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Orbitly · SaaS revenue metrics dashboard (EN · PT · ES)",
  description: "MRR, churn, net revenue retention and cohort analysis for a fictional SaaS company. Built with Next.js, TypeScript, Tailwind CSS and Recharts.",
};

// Applies the saved theme before the first paint to avoid a flash.
// Also hides the page for a moment when the saved or browser language is not English, so the text doesn't flash.
const themeScript = `(function(){var h=document.documentElement;try{var t=localStorage.getItem("theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;h.classList.toggle("dark",d);var l=localStorage.getItem("orbitly.lang")||(navigator.language||"en").slice(0,2).toLowerCase();if(l==="pt"||l==="es"){h.setAttribute("data-pending","");setTimeout(function(){h.removeAttribute("data-pending")},1500)}}catch(e){}})()`;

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
