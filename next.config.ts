import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The stack page is disabled (app/_disabled/stack); its slot is now the live trace.
  async redirects() {
    return [{ source: "/stack", destination: "/trace", permanent: false }];
  },
};

export default nextConfig;
