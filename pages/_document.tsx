import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
	return (
		<Html lang="uz">
			<Head>
				<meta name="robots" content="index,follow" />
				<meta
					name="keywords"
					content="famora korean, topik, topik 1, topik 2, koreys tili, korean mock exam, vocabulary"
				/>
				<meta
					name="description"
					content="FAMORA Korean — Koreys tili, TOPIK I & II, Mock imtihonlar va kunlik lug‘at mashqlari platformasi."
				/>
				<link rel="icon" type="image/svg+xml" href="/img/favicon.svg" />
				<link rel="preconnect" href="https://fonts.googleapis.com" />
				<link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
				<link
					href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
					rel="stylesheet"
				/>
			</Head>
			<body>
				<Main />
				<NextScript />
			</body>
		</Html>
	);
}
