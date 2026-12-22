import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "db.inscriptions.lk",
      },
      {
        protocol: "https",
        hostname: "hobvckcwklraeldxflxf.supabase.co",
      },
    ],
  },
};

export default nextConfig;
