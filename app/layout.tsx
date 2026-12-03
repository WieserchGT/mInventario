import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "700", "800"],
});

export const metadata: Metadata = {
  title: "Arciniega | Inventario",
  description: "Inventario personal de medicamentos.",
  icons: {
    icon: "/logoweb.png",
    apple: "/logoweb.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#161b1f",
};

const temaInicial = `
  (() => {
    try {
      const guardado = localStorage.getItem("tema");
      const tema = guardado || "dark";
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
    <html lang="es" className={nunito.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: temaInicial }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
