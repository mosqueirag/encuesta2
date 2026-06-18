import "./globals.css";

export const metadata = {
  title: "Encuestas de Calidad",
  description: "Sistema de encuestas de calidad del servicio técnico",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
