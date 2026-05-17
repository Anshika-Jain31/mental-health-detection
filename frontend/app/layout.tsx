import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MindfulAI | Your Emotional Intelligence Operating System",
  description: "Multimodal AI therapy, forensics, and guided wellness.",
};

import { MUIProvider } from "@/components/providers/mui-provider";
import { ThemeProvider } from "next-themes";
import { NeuralBackground } from "@/components/ui/neural-background";
import { Toaster } from "react-hot-toast";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <NeuralBackground />
        <ThemeProvider attribute="class" defaultTheme="light">
          <MUIProvider>
            {children}
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  borderRadius: '16px',
                  fontWeight: 700,
                  fontSize: '14px',
                  background: '#fff',
                  color: '#09090B',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.12)',
                  border: '1px solid rgba(0,0,0,0.06)',
                },
                success: {
                  iconTheme: { primary: '#7C3AED', secondary: '#fff' },
                },
              }}
            />
          </MUIProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
