/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  // Por defecto Next.js limita a 1MB lo que un Server Action puede recibir.
  // Las fotos de facturas/comprobantes tomadas con el celular suelen pesar
  // más que eso, así que subimos el límite para que no fallen en silencio.
  experimental: {
    serverActions: {
      bodySizeLimit: "15mb",
    },
  },
};
export default nextConfig;
