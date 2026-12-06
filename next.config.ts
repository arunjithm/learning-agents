import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: { "/lessons/[slug]": ["./content/lessons/**/*"] },
};

export default nextConfig;
