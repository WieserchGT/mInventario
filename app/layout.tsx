import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "LOGOWEB | Inventario privado",
  description: "Inventario personal de medicamentos.",
  icons: {
    icon: "/logoweb.png",
    apple: "/logoweb.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#14171f",
};

const temaInicial = `
  (() => {
    try {
      const guardado = localStorage.getItem("tema");
      const tema = guardado || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
      document.documentElement.dataset.theme = tema;
      document.documentElement.style.colorScheme = tema;
    } catch {
      document.documentElement.dataset.theme = "dark";
    }
  })();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: temaInicial }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
