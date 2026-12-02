import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@mochimate/shared", "@mochimate/chibi-engine"],
};

export default nextConfig;
