import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EduVerse-AI · Unified Learning & Teaching Hub",
  description: "Local-first AI-powered student productivity and teacher classroom management platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-indigo-50 via-slate-50 to-cyan-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
