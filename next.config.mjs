import { apexDomain, productionOrigin } from "./lib/site-url.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: apexDomain.replaceAll(".", "\\.") }],
        destination: `${productionOrigin}/:path*`,
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
