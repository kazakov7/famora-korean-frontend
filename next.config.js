/** @type {import('next').NextConfig} */
const { i18n } = require('./next-i18next.config');

const api = (process.env.QUIZ_API_URL || 'http://localhost:4000').replace(/\/$/, '');

const nextConfig = {
	reactStrictMode: true,
	poweredByHeader: false,
	i18n,
	env: {
		NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || api,
		NEXT_PUBLIC_SITE_URL: process.env.QUIZ_SITE_URL || 'http://localhost:3000',
	},
	async rewrites() {
		return [
			{ source: '/api/graphql', destination: `${api}/graphql` },
			{ source: '/api/exam-media/:filename', destination: `${api}/api/exam-media/:filename` },
			{
				source: '/auth/:provider(google|telegram)/:action(start|callback)',
				destination: `${api}/auth/:provider/:action`,
			},
		];
	},
};

module.exports = nextConfig;
