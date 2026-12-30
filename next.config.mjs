/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  // Build autocontenido para despliegue (el paquete lleva su propio node_modules).
  output: "standalone",
  // El binario del motor Prisma, el runtime @prisma/client y la base semilla
  // viajan en la traza del build. Sin esto, /app/node_modules/.prisma/client
  // no encuentra @prisma/client/runtime/library.js y el servidor arranca roto.
  outputFileTracingIncludes: {
    "/**": [
      "./node_modules/.prisma/**",
      "./node_modules/@prisma/client/**",
      "./prisma/dev.db",
    ],
  },
};

export default nextConfig;
