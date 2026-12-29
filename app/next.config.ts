import type { NextConfig } from 'next'

import path from 'path'

import { config } from 'dotenv'

// Carga las variables de entorno desde la raíz del monorepo
config({ path: '../.env' })

const nextConfig: NextConfig = {
  experimental: {
    useTypeScriptCli: true,
  },
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  reactCompiler: true,
  transpilePackages: ['@package/database'],
  turbopack: {
    root: path.resolve('..'),
  },
  allowedDevOrigins: ['localhost', '192.168.0.20', '192.168.0.227'],
  images: {
    unoptimized: true,
  },
}

export default nextConfig
