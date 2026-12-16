/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    // Set BACKEND_URL (e.g. your Render URL) in the hosting dashboard for production
    const backend = (process.env.BACKEND_URL || 'http://localhost:5000').replace(/\/$/, '');
    return [
      {
        source: '/api/:path*',
        destination: `${backend}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
