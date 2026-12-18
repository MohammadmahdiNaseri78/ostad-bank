const nextConfig = {
  basePath: '/ostad-bank/admin-panel',
  poweredByHeader: false,
  devIndicators: false,
  experimental: { cpus: 1 },
  async headers() {
    return [{source: '/:path*', headers: [
      {key:'X-Content-Type-Options',value:'nosniff'},
      {key:'X-Frame-Options',value:'DENY'},
      {key:'Referrer-Policy',value:'same-origin'},
      {key:'X-Robots-Tag',value:'noindex, nofollow'}
    ]}];
  }
};
export default nextConfig;
