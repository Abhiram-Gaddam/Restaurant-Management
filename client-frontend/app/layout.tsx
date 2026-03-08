import "./globals.css";
import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import Navbar from "./components/Navbar";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Premium Dining Experience",
  description: "Restaurant Management System",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"> 
    
      <body className={`${inter.variable} ${playfair.variable} font-sans bg-[#F8F9FA] text-[#111827] antialiased`}>
      <Navbar />
        {children}
      </body>
    </html>
  );
}