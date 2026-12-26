import type { NextConfig } from "next";

const config: NextConfig = {
  // The arcade has the same addresses here as in the portfolio
  redirects: async () => [{ source: "/", destination: "/arcade", permanent: false }],
};

export default config;
