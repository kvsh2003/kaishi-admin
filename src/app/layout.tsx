import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kaishi Admin Portal",
  description: "Management Dashboard for Vacancies, Applications & Roles",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#f4f4f3] text-slate-950 font-sans antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
