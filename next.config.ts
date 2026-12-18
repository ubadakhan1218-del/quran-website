import type { NextConfig } from "next";

// Preview-only: the sandbox proxy serves the dev server through
// https://3000-<suffix>, so Next must trust that origin for dev assets/HMR.
// Only active when BASE44_PREVIEW_MODE is exactly "1".
const previewOrigins =
  process.env.BASE44_PREVIEW_MODE === "1" && process.env.BASE44_PUBLIC_HOST_SUFFIX
    ? [`3000-${process.env.BASE44_PUBLIC_HOST_SUFFIX}`]
    : [];

const nextConfig: NextConfig = {
  allowedDevOrigins: previewOrigins,
  serverExternalPackages: ["@prisma/client"],
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
};

export default nextConfig;
