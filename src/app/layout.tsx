import "./globals.css";
import type { Metadata } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: "Kaishi Admin Portal · System v2",
  description: "Management Dashboard for Vacancies, Applications & Roles",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
  }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var path = window.location.pathname;
                  var saved = localStorage.getItem('kaishi-theme');
                  var isWhiteOnly = path === '/' || path === '/login';
                  var isDark = !isWhiteOnly && (saved === 'dark' || (saved === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches));
                  if (isDark) {
                    document.documentElement.classList.add('dark');
                    document.documentElement.setAttribute('data-theme', 'dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                    document.documentElement.classList.add('light');
                    document.documentElement.setAttribute('data-theme', 'light');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="bg-white text-zinc-900 font-sans antialiased min-h-screen selection:bg-zinc-900 selection:text-white">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
