import "./globals.css";
import { ThemeProvider } from "../src/components/ThemeProvider";
import { AccentProvider } from "../src/components/AccentProvider";
import { CursorProvider } from "../src/components/CursorProvider";
import CursorBalon from "../src/components/CursorBalon";
import BarraSubir from "../src/components/BarraSubir";

export const metadata = {
  title: "Recibos de la casa",
  description: "Administración y división de recibos de servicios públicos",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <ThemeProvider>
          <AccentProvider>
            <CursorProvider>
              <CursorBalon />
              {children}
              <BarraSubir />
            </CursorProvider>
          </AccentProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
