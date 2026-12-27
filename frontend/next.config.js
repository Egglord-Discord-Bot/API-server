const nextConfig = {
	reactStrictMode: true,
	poweredByHeader: false,
	images: {
		remotePatterns: [
			{
				protocol: 'https',
				hostname: 'cdn.discordapp.com',
			},
		],
	},
	allowedDevOrigins: ['192.168.0.50'],
	rewrites: async () => {
		return [
			{
				source: '/api/:path((?!auth|admin/reddit).*)',
				destination: `${process.env.NEXT_PUBLIC_BACKEND_URL}api/:path*`,
			},
		];
	},
	async headers() {
		return [
			{
				source: '/((?!api).*)',
				headers: [
					{
						key: 'X-Frame-Options',
						value: 'SAMEORIGIN',
					},
					{
						key:'Referrer-Policy',
						value: 'origin',
					},
				],
			},
		];
	},
};

module.exports = nextConfig;
