import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    const backendOrigin = (
      process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
    ).replace(/\/+$/, "");

    return [
      {
        source: "/api/auth/:path*",
        destination: `${backendOrigin}/api/auth/:path*`,
      },
      {
        source: "/api/orders/:path*",
        destination: `${backendOrigin}/api/orders/:path*`,
      },
      {
        source: "/api/ai/:path*",
        destination: `${backendOrigin}/api/ai/:path*`,
      },
      {
        source: "/api/dashboard/:path*",
        destination: `${backendOrigin}/api/dashboard/:path*`,
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
