/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Removed experimental turbopackPluginRuntimeStrategy as it is not required for production builds.
};

export default nextConfig;
