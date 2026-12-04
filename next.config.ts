import type { NextConfig } from "next";

// GitHub Pages solo sirve archivos: la web se exporta entera como HTML estático.
// En Pages vive en /alvaropuertolas (lo pone el workflow con PAGES_BASE_PATH); en local, en la raíz.
// Sin Cache Components: la exportación estática no admite prerenderizado parcial (y aquí todo es estático).
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: process.env.PAGES_BASE_PATH ?? "",
  env: { BASE_PATH: process.env.PAGES_BASE_PATH ?? "" }, // el router añade el prefijo solo: hay que quitarlo de los enlaces
  images: { unoptimized: true }, // el optimizador de imágenes necesita servidor
};

export default nextConfig;
