import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata = {
  title: "Bimbel Arrahman - Management",
  description: "Sistem Manajemen Pembelajaran Terpadu",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${outfit.variable} antialiased`}>
      <body className="min-h-screen flex flex-col font-sans bg-slate-50">{children}</body>
    </html>
  );
}
