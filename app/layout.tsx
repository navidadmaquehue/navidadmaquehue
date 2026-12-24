import "./globals.css";
export const metadata = {
  icons: { icon: "/favicon.svg" },
  title: "Navidad Barrio Maquehue · Padre Las Casas",
  description: "Iluminemos juntos las 27 casitas de Maquehue.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
