const typography = {
	fontFamily: ['Plus Jakarta Sans', 'Noto Sans KR', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'].join(','),
	h1: {
		fontWeight: 700,
		letterSpacing: '-0.035em',
		lineHeight: 1.12,
	},
	h2: {
		fontWeight: 700,
		letterSpacing: '-0.03em',
		lineHeight: 1.18,
	},
	h3: {
		fontWeight: 700,
		letterSpacing: '-0.02em',
	},
	button: {
		textTransform: 'none' as const,
		fontWeight: 600,
	},
};

export default typography;
