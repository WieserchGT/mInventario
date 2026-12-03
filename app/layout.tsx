import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "700"],
});

const akira = localFont({
  src: "./fonts/akira-expanded-demo.otf",
  display: "swap",
  weight: "700",
  variable: "--font-titulo",
});

const nexa = localFont({
  src: "./fonts/nexa-heavy.ttf",
  display: "swap",
  weight: "800",
  variable: "--font-etiqueta",
});

const photograph = localFont({
  src: "./fonts/photograph-signature.ttf",
  display: "swap",
  weight: "400",
  variable: "--font-marca",
});

const louisGeorge = localFont({
  src: "./fonts/louis-george-cafe-bold.ttf",
  display: "swap",
  weight: "700",
  variable: "--font-cuenta",
});

export const metadata: Metadata = {
  title: {
    default: "Arciniega | Inventario",
    template: "Arciniega | %s",
  },
  description: "Inventario de medicamentos.",
  icons: {
    icon: "/logoweb.png",
    apple: "/logoweb.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

const temaInicial = `
  (() => {
    try {
      const guardado = localStorage.getItem("tema");
      const tema = guardado || (
        window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"
      );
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
    <html
      lang="es"
      className={`${nunito.variable} ${akira.variable} ${nexa.variable} ${photograph.variable} ${louisGeorge.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: temaInicial }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
