import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { SITIO } from "@/lib/whatsapp";
import RegistrarSW from "@/components/pwa/RegistrarSW";

// metadataBase: las imágenes de la vista previa (WhatsApp) tienen que ser links completos.
export const metadata: Metadata = {
  metadataBase: new URL(SITIO),
  title: "De Todo Un Poquito",
  description: "Pet shop: alimentos, accesorios, limpieza y hogar",
  applicationName: "De Todo Un Poquito",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "DTUP Gestión",
    statusBarStyle: "default",
  },
  icons: {
    apple: "/icons/apple-touch-icon.png",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0b" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
        <RegistrarSW />
      </body>
    </html>
  );
}
