import type { NextConfig } from "next";

const config: NextConfig = {
  images: { unoptimized: true },
  turbopack: { root: __dirname },
  async headers() {
    return [
      {
        source: "/:dir(img|scene)/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default config;
