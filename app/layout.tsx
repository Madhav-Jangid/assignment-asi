import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import "./globals.css";
import "./animations.css";

export const metadata: Metadata = {
  title: "ASI Commerce MVP",
  description: "Apple-inspired dynamic e-commerce catalog",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      data-scroll-behavior="smooth"
      data-theme="light"
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Footer />
      </body>
    </html>
  );
}
