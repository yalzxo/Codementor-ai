import type { Metadata } from "next";
import { Outfit, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "CodeMentor AI | AI-Powered DSA Interview Coach",
  description: "CodeMentor AI is an interactive platform built for computer science students and DSA learners to prepare for technical interviews. Paste C++, Java, or Python code to receive structured intuition, thought process, dry runs, line-by-line breakdowns, complexity derivations, and verbal interview explanations.",
  keywords: ["DSA", "Data Structures", "Algorithms", "Technical Interview Prep", "LeetCode Coach", "C++", "Java", "Python", "Computer Science"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className={`${outfit.variable} ${jetbrainsMono.variable} min-h-full flex flex-col bg-slate-950 text-slate-50 font-sans`}>
        {children}
      </body>
    </html>
  );
}
